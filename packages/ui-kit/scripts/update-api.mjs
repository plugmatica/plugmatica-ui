#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptFile = fileURLToPath(import.meta.url);
const defaultRoot = path.resolve(path.dirname(scriptFile), "..");

function resolveModule(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile())
      return candidate;
  }
  return null;
}

function exportedName(token) {
  const cleaned = token.replace(/\/\*[\s\S]*?\*\//g, "").trim();
  if (!cleaned) return null;
  const withoutType = cleaned.replace(/^type\s+/, "").trim();
  const alias = withoutType.split(/\s+as\s+/);
  return (alias[1] ?? alias[0]).trim() || null;
}

export function collectExports(entry) {
  const symbols = new Set();
  const files = new Set();
  const visited = new Set();
  function visit(file) {
    file = path.resolve(file);
    if (visited.has(file) || !fs.existsSync(file)) return;
    visited.add(file);
    files.add(file);
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(
      /export\s+(?:declare\s+)?(?:abstract\s+)?(?:const|let|var|function|class|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g,
    ))
      symbols.add(match[1]);
    for (const match of source.matchAll(
      /export\s+(?:type\s+)?\{([\s\S]*?)\}(?:\s+from\s+["']([^"']+)["'])?\s*;?/g,
    )) {
      for (const token of match[1].split(",")) {
        const name = exportedName(token);
        if (name) symbols.add(name);
      }
      if (match[2]?.startsWith(".")) {
        const target = resolveModule(file, match[2]);
        if (target) files.add(path.resolve(target));
      }
    }
    for (const match of source.matchAll(
      /export\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s+["'][^"']+["']/g,
    ))
      symbols.add(match[1]);
    for (const match of source.matchAll(
      /export\s+(?:type\s+)?\*\s+from\s+["'](\.[^"']+)["']/g,
    )) {
      const target = resolveModule(file, match[1]);
      if (target) visit(target);
    }
  }
  visit(entry);
  return { symbols: [...symbols].sort(), files: [...files].sort() };
}

// Preserve byte offsets while hiding TypeScript comments and quoted text.
// A JSDoc apostrophe (for example "ErrorState's") must never cause the
// interface scanner to consume the remainder of a file as a string literal.
function codeOnly(source) {
  // JS string offsets are UTF-16 code units, including in files with emoji.
  const characters = source.split("");
  let state = "code";
  let quote = null;
  let escaped = false;
  for (let index = 0; index < characters.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (state === "line-comment") {
      if (char === "\n") state = "code";
      else characters[index] = " ";
      continue;
    }
    if (state === "block-comment") {
      characters[index] = char === "\n" ? "\n" : " ";
      if (char === "*" && next === "/") {
        characters[index + 1] = " ";
        index += 1;
        state = "code";
      }
      continue;
    }
    if (state === "string") {
      characters[index] = char === "\n" ? "\n" : " ";
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) state = "code";
      continue;
    }
    if (char === "/" && next === "/") {
      characters[index] = characters[index + 1] = " ";
      index += 1;
      state = "line-comment";
    } else if (char === "/" && next === "*") {
      characters[index] = characters[index + 1] = " ";
      index += 1;
      state = "block-comment";
    } else if (char === '"' || char === "'" || char === "`") {
      characters[index] = " ";
      quote = char;
      escaped = false;
      state = "string";
    }
  }
  return characters.join("");
}

function findMatchingBrace(source, openIndex) {
  let depth = 0;
  for (let index = openIndex; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    else if (source[index] === "}" && --depth === 0) return index;
  }
  return -1;
}

function topLevelPropNames(body) {
  const names = [];
  let depth = 0;
  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (depth === 0) {
      const match = trimmed.match(/^(?:readonly\s+)?([A-Za-z_$][\w$]*)\??\s*:/);
      if (match) names.push(match[1]);
    }
    for (const char of line) {
      if (char === "{" || char === "(" || char === "[") depth += 1;
      else if (char === "}" || char === ")" || char === "]")
        depth = Math.max(0, depth - 1);
    }
  }
  return [...new Set(names)].sort();
}

function propInventory(root, files, exportedSymbols) {
  const result = [];
  const exported = new Set(exportedSymbols);
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const structure = codeOnly(source);
    const re = /export\s+(interface|type)\s+([A-Za-z_$][\w$]*Props)\b/g;
    for (const match of source.matchAll(re)) {
      const [, kind, name] = match;
      if (!exported.has(name)) continue;
      const declarationStart = match.index + match[0].length;
      const semicolon = structure.indexOf(";", declarationStart);
      const candidateOpen = structure.indexOf("{", declarationStart);
      const open =
        kind === "interface" ||
        (candidateOpen >= 0 && (semicolon < 0 || candidateOpen < semicolon))
          ? candidateOpen
          : -1;
      let props = [];
      let declarationEnd =
        semicolon >= 0 ? semicolon : source.indexOf("\n", match.index);
      if (open >= 0) {
        const close = findMatchingBrace(structure, open);
        if (close > open)
          props = topLevelPropNames(structure.slice(open + 1, close));
        declarationEnd = open;
      }
      const declarationPrefix = source
        .slice(match.index, declarationEnd)
        .replace(/\s+/g, " ")
        .trim();
      result.push({
        name,
        kind,
        source: path.relative(root, file).split(path.sep).join("/"),
        declaration: declarationPrefix,
        props,
        controlled: props.filter(
          (item) =>
            item === "value" ||
            item.startsWith("current") ||
            item === "open" ||
            item === "checked",
        ),
        uncontrolled: props.filter((item) => item.startsWith("default")),
        callbacks: props.filter((item) => item.startsWith("on")),
        states: props.filter((item) =>
          [
            "disabled",
            "readOnly",
            "loading",
            "error",
            "emptyState",
            "loadingState",
            "filteredEmptyState",
          ].includes(item),
        ),
        accessibility: props.filter(
          (item) =>
            item.startsWith("aria") ||
            item === "label" ||
            item === "description",
        ),
        semanticExtension:
          declarationPrefix.includes("SemanticExtensionProps") ||
          props.includes("extension") ||
          props.includes("extensions"),
      });
    }
  }
  return result.sort(
    (a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source),
  );
}

export function createPublicApiSnapshot(root = defaultRoot) {
  const normal = collectExports(path.join(root, "src", "index.ts"));
  const host = collectExports(path.join(root, "src", "host.ts"));
  const semantic = collectExports(path.join(root, "src", "semantic.ts"));
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  );
  const cssExports = Object.entries(manifest.exports ?? {})
    .filter(([, value]) => typeof value === "string" && value.endsWith(".css"))
    .map(([key, value]) => ({ key, target: value }))
    .sort((a, b) => a.key.localeCompare(b.key));
  return {
    schemaVersion: 2,
    package: manifest.name,
    entrypoints: {
      root: { classification: "plugin-author", symbols: normal.symbols },
      host: { classification: "advanced-host-runtime", symbols: host.symbols },
      semantic: {
        classification: "platform-companion-internal",
        symbols: semantic.symbols,
      },
      css: cssExports,
    },
    props: propInventory(root, normal.files, normal.symbols),
  };
}

export function serializePublicApiSnapshot(root = defaultRoot) {
  return `${JSON.stringify(createPublicApiSnapshot(root), null, 2)}\n`;
}

export function createPublicPropReport(
  root = defaultRoot,
  snapshot = createPublicApiSnapshot(root),
) {
  const rows = [];
  for (const entry of snapshot.props ?? []) {
    const source = fs.readFileSync(path.join(root, entry.source), "utf8");
    for (const prop of entry.props ?? []) {
      let category = "value/slot";
      if (prop.startsWith("on")) category = "callback";
      else if (prop.startsWith("default")) category = "uncontrolled-default";
      else if (
        [
          "value",
          "open",
          "checked",
          "page",
          "selectedKeys",
          "expandedKeys",
          "date",
          "view",
        ].includes(prop)
      )
        category = "controlled-state";
      else if (
        [
          "disabled",
          "readOnly",
          "loading",
          "error",
          "emptyState",
          "loadingState",
          "filteredEmptyState",
        ].includes(prop)
      )
        category = "state";
      else if (
        prop.startsWith("aria") ||
        ["label", "description"].includes(prop)
      )
        category = "accessibility/content";
      const flags = [];
      const escapedProp = prop.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const optionalBoolean = new RegExp(
        `\\b${escapedProp}\\?\\s*:\\s*boolean\\b`,
      ).test(source);
      if (optionalBoolean)
        flags.push("optional-boolean: verify default/tri-state intent");
      if (prop === "size" && /Card.*Props/.test(entry.name))
        flags.push("ambiguous-size");
      rows.push([entry.name, prop, category, flags.join("; ") || "-"]);
    }
  }
  return [
    "# Generated public prop inventory",
    "",
    "Generated from the shipping public API snapshot. Do not hand-edit.",
    "",
    "| Public props type | Prop | Category | Review flags |",
    "|---|---|---|---|",
    ...rows.map(
      (row) =>
        `| ${row.map((value) => String(value).replaceAll("|", "\\|")).join(" | ")} |`,
    ),
    "",
  ].join("\n");
}

export function updatePublicApiArtifacts(root = defaultRoot) {
  const apiDir = path.join(root, "api");
  fs.mkdirSync(apiDir, { recursive: true });
  const snapshot = createPublicApiSnapshot(root);
  fs.writeFileSync(
    path.join(apiDir, "public-api.snapshot.json"),
    `${JSON.stringify(snapshot, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(apiDir, "public-props.md"),
    createPublicPropReport(root, snapshot),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptFile) {
  updatePublicApiArtifacts(defaultRoot);
  console.log("Updated api/public-api.snapshot.json and api/public-props.md.");
}
