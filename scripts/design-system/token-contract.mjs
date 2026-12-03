#!/usr/bin/env node
/**
 * Source-level Plugmatica token dependency and CSS-entry contract.
 * PostCSS is used to interpret declarations and imports. This does NOT compile
 * Tailwind, assert rendered React behaviour, or replace browser cascade checks.
 *
 * Usage: node token-contract.mjs [check|scan] [--frontend PATH] [--report FILE]
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
let postcss;
try {
  postcss = require("postcss");
} catch {
  throw new Error("PostCSS is required; run pnpm install --frozen-lockfile");
}

const here = path.dirname(fileURLToPath(import.meta.url));
const defaultFrontend = path.resolve(here, "../..");
const LOCAL_IMPORT = /^['"]([^'"]+)['"]/;
const pmName = /^--pm-[a-z0-9_-]+$/;

/** Parse CSS var() calls, retaining fallback status without losing nested calls. */
export function varReferences(value) {
  const refs = [];
  const input = String(value);
  for (let i = 0; i < input.length; i++) {
    if (input.slice(i, i + 4).toLowerCase() !== "var(") continue;
    const start = i + 4;
    let depth = 1;
    let end = start;
    let comma = -1;
    for (; end < input.length && depth > 0; end++) {
      const ch = input[end];
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (ch === "," && depth === 1 && comma < 0) comma = end;
    }
    if (depth !== 0) {
      refs.push({ malformed: true });
      continue;
    }
    const name = input.slice(start, comma < 0 ? end - 1 : comma).trim();
    if (pmName.test(name)) refs.push({ name, fallback: comma >= 0 });
    // Do not advance `i`: nested fallback var()s must be inspected as well.
  }
  return refs;
}

/** Scope-aware reference graph: a :root/light default can be overridden in dark. */
export function inspectTokenSources(tokenCss, componentCss) {
  const errors = [];
  const base = new Map();
  const dark = new Map();
  const lightRoles = new Set();
  const darkRoles = new Set();
  const propertyLocations = new Map();
  for (const [label, source] of [
    ["tokens.css", tokenCss],
    ["component-tokens.css", componentCss],
  ]) {
    const ast = postcss.parse(source, { from: label });
    ast.walkRules((rule) => {
      const selectors = rule.selectors ?? [];
      const isDark = selectors.some(
        (selector) => selector.trim() === '[data-theme="dark"]',
      );
      const isLight = selectors.some(
        (selector) => selector.trim() === '[data-theme="light"]',
      );
      const isRoot = selectors.some((selector) => selector.trim() === ":root");
      if (!isDark && !isLight && !isRoot) return;
      const seen = new Set();
      rule.walkDecls((decl) => {
        if (!decl.prop.startsWith("--pm-")) return;
        const name = decl.prop.trim();
        if (!pmName.test(name))
          errors.push(
            `${label}:${decl.source.start.line} invalid token name ${name}`,
          );
        if (seen.has(name))
          errors.push(
            `${label}:${decl.source.start.line} duplicate ${name} within ${rule.selector}`,
          );
        seen.add(name);
        const record = {
          value: decl.value.trim(),
          file: label,
          line: decl.source.start.line,
        };
        if (isDark) {
          dark.set(name, record);
          darkRoles.add(name);
        } else {
          base.set(name, record);
          if (isLight) lightRoles.add(name);
        }
        propertyLocations.set(name, label);
      });
    });
  }
  for (const name of lightRoles)
    if (!darkRoles.has(name)) errors.push(`light-only semantic role ${name}`);
  for (const name of darkRoles)
    if (!lightRoles.has(name)) errors.push(`dark-only semantic role ${name}`);

  const summary = {};
  for (const [theme, overrides] of [
    ["light", new Map()],
    ["dark", dark],
  ]) {
    const definitions = new Map([...base, ...overrides]);
    const visiting = new Set();
    const visited = new Set();
    const cycles = new Set();
    let edges = 0;
    const visit = (name, stack = []) => {
      if (visiting.has(name)) {
        const start = stack.indexOf(name);
        cycles.add(stack.slice(start).concat(name).join(" -> "));
        return;
      }
      if (visited.has(name)) return;
      const decl = definitions.get(name);
      if (!decl) return;
      visiting.add(name);
      for (const ref of varReferences(decl.value)) {
        if (ref.malformed) {
          errors.push(
            `${theme} ${decl.file}:${decl.line}: malformed var() in ${name}`,
          );
          continue;
        }
        edges++;
        if (!definitions.has(ref.name)) {
          if (!ref.fallback)
            errors.push(
              `${theme} ${decl.file}:${decl.line} ${name} requires undefined ${ref.name}`,
            );
          continue;
        }
        visit(ref.name, [...stack, name]);
      }
      visiting.delete(name);
      visited.add(name);
    };
    for (const name of definitions.keys()) visit(name);
    for (const cycle of cycles)
      errors.push(`${theme} variable dependency cycle: ${cycle}`);
    summary[theme] = {
      definedTokens: definitions.size,
      dependencyEdges: edges,
      cycles: cycles.size,
    };
  }
  return {
    errors: [...new Set(errors)].sort(),
    summary,
    roleCounts: { light: lightRoles.size, dark: darkRoles.size },
    componentTokens: [...propertyLocations.values()].filter(
      (file) => file === "component-tokens.css",
    ).length,
  };
}

/** Traverse source @imports so incomplete import chains and wrong ordering fail. */
export function inspectEntrypoints(
  cssRoot,
  load = (file) => readFileSync(file, "utf8"),
) {
  const errors = [];
  const entries = ["tailwind-entry.css", "components-only.entry.css"];
  const targets = [
    "tokens.css",
    "component-tokens.css",
    "tailwind-theme-bridge.css",
    "theme.aliases.css",
    "components.index.css",
    "resilience.css",
  ];
  const report = {};
  for (const name of entries) {
    const resolved = [];
    const active = new Set();
    const expand = (file) => {
      const normalized = path.resolve(file);
      if (active.has(normalized)) {
        errors.push(`${name}: circular CSS import ${file}`);
        return;
      }
      active.add(normalized);
      let css;
      try {
        css = load(normalized);
      } catch {
        errors.push(`${name}: missing local CSS import ${file}`);
        active.delete(normalized);
        return;
      }
      resolved.push(normalized);
      const ast = postcss.parse(css, { from: normalized });
      ast.walkAtRules("import", (rule) => {
        const match = LOCAL_IMPORT.exec(rule.params.trim());
        if (!match) return;
        if (match[1].startsWith("."))
          expand(path.resolve(path.dirname(normalized), match[1]));
      });
      active.delete(normalized);
    };
    const input = path.join(cssRoot, name);
    expand(input);
    const files = resolved.map((file) => path.basename(file));
    for (const target of targets) {
      const occurrences = files.filter((file) => file === target).length;
      if (occurrences !== 1)
        errors.push(
          `${name}: ${target} reachable ${occurrences} times, expected once`,
        );
    }
    const indices = targets.map((target) => files.indexOf(target));
    if (
      indices.every((i) => i >= 0) &&
      indices.some((i, n) => n > 0 && i <= indices[n - 1])
    ) {
      errors.push(
        `${name}: foundation aliases/components import order is invalid`,
      );
    }
    const entrySource = load(input);
    if (
      !entrySource.includes("@custom-variant dark") ||
      !entrySource.includes('[data-theme="dark"]')
    )
      errors.push(`${name}: explicit dark variant missing`);
    if (!entrySource.includes('@config "../../../tailwind.config.js"'))
      errors.push(`${name}: Tailwind config missing`);
    if (!entrySource.includes("@source"))
      errors.push(`${name}: Tailwind source scanning missing`);
    if (
      name === "components-only.entry.css" &&
      (/^\s*@import\s+["']tailwindcss["']/m.test(entrySource) ||
        /tailwindcss\/preflight/.test(entrySource))
    ) {
      errors.push(
        `${name}: component-only bundle must not include Tailwind preflight/global reset`,
      );
    }
    report[name] = { sourceFiles: files.length, importGraph: files };
  }
  return { errors: [...new Set(errors)].sort(), entries: report };
}

export function checkFrontend(frontend = defaultFrontend) {
  const tokens = path.join(frontend, "packages/ui-kit/src/foundations/tokens");
  const cssRoot = path.join(frontend, "packages/ui-kit/src/foundations/css");
  const tokenSources = inspectTokenSources(
    readFileSync(path.join(tokens, "tokens.css"), "utf8"),
    readFileSync(path.join(tokens, "component-tokens.css"), "utf8"),
  );
  const entrypoints = inspectEntrypoints(cssRoot);
  return {
    mode: "SOURCE_AST_ONLY_NOT_COMPILED_CSS_OR_REACT",
    tokenSources,
    entrypoints,
    errors: [...tokenSources.errors, ...entrypoints.errors],
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const command = process.argv[2] ?? "check";
  if (!["scan", "check"].includes(command))
    throw new Error(
      "Usage: token-contract.mjs [check|scan] [--frontend dir] [--report file]",
    );
  const flags = new Map();
  for (let i = 3; i < process.argv.length; i += 2) {
    if (!process.argv[i]?.startsWith("--") || !process.argv[i + 1])
      throw new Error("Expected --frontend dir or --report file");
    flags.set(process.argv[i].slice(2), process.argv[i + 1]);
  }
  const report = checkFrontend(
    path.resolve(flags.get("frontend") ?? defaultFrontend),
  );
  const out = flags.get("report");
  if (out) {
    mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    writeFileSync(path.resolve(out), JSON.stringify(report, null, 2) + "\n");
  }
  console.log(
    `${command.toUpperCase()} Token contract: ${report.tokenSources.summary.light.definedTokens} light / ${report.tokenSources.summary.dark.definedTokens} dark tokens; ${report.errors.length} contract error(s).`,
  );
  for (const error of report.errors) console.error("  " + error);
  if (command === "check" && report.errors.length) process.exitCode = 1;
}
