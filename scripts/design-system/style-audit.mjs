#!/usr/bin/env node
/**
 * Progressive design-literal audit. ASTs, not source-text substitutions.
 * Findings are review candidates; only *new* candidates above a frozen baseline
 * fail `check`. Existing debt is never silently classified as compliant.
 *
 * Install dependencies next to this script, or use NODE_PATH for system-wide
 * installations during offline recovery (CommonJS resolution is intentional).
 */
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
let postcss;
let ts;
try {
  postcss = require("postcss");
  ts = require("typescript");
} catch (cause) {
  console.error(
    "The design-system audit requires workspace PostCSS and TypeScript. Run pnpm install --frozen-lockfile.",
    cause.message,
  );
  process.exit(2);
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultFrontend = path.resolve(scriptDir, "../..");
const defaultBaseline = path.join(scriptDir, "style-baseline.json");
const defaultExceptions = path.join(scriptDir, "registries/exceptions.json");
const defaultTokenRequests = path.join(
  scriptDir,
  "registries/token-defaults.json",
);
const flags = new Map();
let command = process.argv[2] ?? "scan";
for (let i = 3; i < process.argv.length; i += 2) {
  if (!process.argv[i].startsWith("--") || !process.argv[i + 1]) {
    console.error(
      "Usage: style-audit.mjs scan|baseline|check [--root frontend-dir] [--baseline json] [--exceptions json] [--token-requests json] [--report json]",
    );
    process.exit(2);
  }
  flags.set(process.argv[i].slice(2), process.argv[i + 1]);
}
if (!["scan", "baseline", "check"].includes(command)) {
  console.error("Expected scan, baseline, or check");
  process.exit(2);
}
const frontend = path.resolve(flags.get("root") ?? defaultFrontend);
const baselinePath = path.resolve(flags.get("baseline") ?? defaultBaseline);
const exceptionsPath = path.resolve(
  flags.get("exceptions") ?? defaultExceptions,
);
const tokenRequestsPath = path.resolve(
  flags.get("token-requests") ?? defaultTokenRequests,
);
const reportPath = flags.get("report")
  ? path.resolve(flags.get("report"))
  : null;
const excludedDirs = new Set([
  "dist",
  "node_modules",
  "coverage",
  "__tests__",
  "__snapshots__",
  "generated",
  ".git",
]);
const relevantExt = /\.(css|tsx?|jsx?)$/i;
const hasLength =
  /(?:^|[^\w.])-?\d*\.?\d+(?:px|rem|em|vh|vw|vmin|vmax|ch|ex|pt|ms|s)\b/i;
const hasColor = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\((?!\s*var\()/i;
const hasMixedPercent = /color-mix\([\s\S]*?\b\d+(?:\.\d+)?%/i;
const namedColor =
  /^(?:black|white|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|navy|maroon|teal|aqua|fuchsia|lime|olive)$/i;
const hasUnitlessDesign = /^(?:-?\d+(?:\.\d+)?|(?:-?\d+(?:\.\d+)?\s+){2,})$/;
const cssDesignProperty =
  /^(?:--pm-|color$|background(?:-color)?$|border(?:-(?:top|right|bottom|left|block|inline))?(?:-color|-width|-radius)?$|outline(?:-color|-width|-offset)?$|box-shadow$|text-shadow$|font(?:-size|-weight|-family)?$|line-height$|letter-spacing$|padding(?:-.+)?$|margin(?:-.+)?$|gap$|(?:row|column)-gap$|width$|height$|(?:min|max)-(?:width|height)$|(?:inset|top|right|bottom|left)$|opacity$|z-index$|transition(?:-.+)?$|animation(?:-.+)?$|transform$|stroke(?:-width)?$|fill$|border-spacing$)/i;
const geometryProperty =
  /^(?:transform|translate|rotate|transform-origin|object-position|clip-path)$/i;
const cssSimpleValues = new Set([
  "0",
  "0px",
  "0%",
  "auto",
  "none",
  "normal",
  "inherit",
  "initial",
  "unset",
  "revert",
  "transparent",
  "currentcolor",
  "100%",
  "50%",
  "1px 0 0",
  "1",
  "0.5",
]);
function normal(value) {
  return String(value).replace(/\s+/g, " ").trim();
}
// Prettier can insert whitespace just inside CSS function parentheses. It is
// not a new design value. Keep quoted strings, comments and escapes intact
// when removing those spaces; never remove whitespace between CSS tokens.
function normalCss(value) {
  return normal(value).replace(
    /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\/|\\[\s\S]|(\()\s+|\s+(\))/g,
    (match, opening, closing) => opening ?? closing ?? match,
  );
}
function findingValue(rule, value) {
  return rule.startsWith("css-") ? normalCss(value) : normal(value);
}
function fingerprint(p, rule, property, value) {
  return sha([p, rule, property, findingValue(rule, value)].join("\0"));
}
function sha(value) {
  return createHash("sha256").update(value).digest("hex").slice(0, 20);
}
function scanFiles(root) {
  const result = [];
  const addRecursive = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!excludedDirs.has(entry.name))
          addRecursive(path.join(dir, entry.name));
      } else if (
        entry.isFile() &&
        relevantExt.test(entry.name) &&
        !/\.(?:test|spec|d)\.(?:tsx?|jsx?)$/i.test(entry.name)
      ) {
        const file = path.join(dir, entry.name);
        // The standalone registry consumer represents an external host's own
        // layout, not styling shipped by a UI library. Keep this exclusion exact.
        if (
          path.relative(root, file).split(path.sep).join("/") !==
          "packages/ui-kit/scripts/release/standalone-fixture/src/style.css"
        )
          result.push(file);
      }
    }
  };
  addRecursive(path.join(root, "packages"));
  addRecursive(path.join(root, "apps"));
  return result.sort();
}
function candidate(property, value) {
  const p = normal(property).toLowerCase();
  const v = normal(value);
  if (!cssDesignProperty.test(p) || !v || cssSimpleValues.has(v.toLowerCase()))
    return false;
  if (geometryProperty.test(p)) return false; // actual coordinate maths needs a separate focused audit
  if (hasLength.test(v) || hasColor.test(v) || hasMixedPercent.test(v))
    return true;
  if (
    /(?:^|-)color$|^color$|^background$|^fill$|^stroke$/.test(p) &&
    namedColor.test(v)
  )
    return true;
  if (/^(?:margin|padding)(?:-.+)?$/.test(p) && /\d+(?:\.\d+)?%/.test(v))
    return true;
  if (
    [
      "opacity",
      "z-index",
      "font-weight",
      "line-height",
      "stroke-width",
    ].includes(p) &&
    hasUnitlessDesign.test(v) &&
    v !== "0"
  )
    return true;
  if (p.startsWith("--pm-") && /^\d+(?:\.\d+)?%$/.test(v)) return true;
  return false;
}
const findings = [];
function append(abs, line, rule, property, value, snippet) {
  const p = path.relative(frontend, abs).split(path.sep).join("/");
  const normalized = findingValue(rule, value);
  const f = {
    path: p,
    line,
    rule,
    property,
    value: normalized,
    excerpt: normal(snippet).slice(0, 200),
  };
  f.fingerprint = fingerprint(p, rule, property, normalized);
  findings.push(f);
}
function inspectCss(abs, source) {
  const ast = postcss.parse(source, { from: abs });
  ast.walkAtRules((rule) => {
    if (
      /^(?:media|container)$/i.test(rule.name) &&
      /-?\d+(?:\.\d+)?(?:px|rem|em)\b/i.test(rule.params)
    ) {
      append(
        abs,
        rule.source?.start?.line ?? 1,
        "css-breakpoint",
        "@" + rule.name,
        rule.params,
        rule.toString().slice(0, 120),
      );
    }
  });
  ast.walkDecls((decl) => {
    const property = decl.prop.trim();
    const value = decl.value.trim();
    if (!candidate(property, value)) return;
    const rule = property.startsWith("--pm-")
      ? "css-token-value"
      : "css-literal";
    append(
      abs,
      decl.source?.start?.line ?? 1,
      rule,
      property,
      value,
      `${property}: ${value}`,
    );
  });
}
function inspectTs(abs, source) {
  const file = ts.createSourceFile(
    abs,
    source,
    ts.ScriptTarget.Latest,
    true,
    /\.tsx$/i.test(abs) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const pos = (node) =>
    file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
  const str = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      return node.text;
    if (ts.isNumericLiteral(node)) return node.text;
    if (
      ts.isPrefixUnaryExpression(node) &&
      node.operator === ts.SyntaxKind.MinusToken &&
      ts.isNumericLiteral(node.operand)
    )
      return "-" + node.operand.text;
    return null;
  };
  const inspectStyleObject = (object) => {
    if (!ts.isObjectLiteralExpression(object)) return;
    for (const prop of object.properties) {
      if (!ts.isPropertyAssignment(prop)) continue;
      const key =
        ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)
          ? prop.name.text
          : null;
      if (!key) continue;
      const value = str(prop.initializer);
      const cssKey = key.startsWith("--")
        ? key
        : key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
      const numeric =
        ts.isNumericLiteral(prop.initializer) ||
        (ts.isPrefixUnaryExpression(prop.initializer) &&
          ts.isNumericLiteral(prop.initializer.operand));
      if (
        value !== null &&
        (candidate(cssKey, value) ||
          (numeric &&
            cssDesignProperty.test(cssKey) &&
            value !== "0" &&
            !geometryProperty.test(cssKey)))
      ) {
        append(
          abs,
          pos(prop),
          "tsx-inline-style",
          cssKey,
          value,
          prop.getText(file),
        );
      }
    }
  };
  const walk = (node) => {
    if (ts.isJsxAttribute(node)) {
      if (
        node.name.text === "style" &&
        node.initializer &&
        ts.isJsxExpression(node.initializer)
      ) {
        const expr = node.initializer.expression;
        if (expr) inspectStyleObject(expr);
      }
      if (node.name.text === "className" && node.initializer) {
        const expr = ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer;
        if (expr) {
          const strings = [];
          if (ts.isTemplateExpression(expr))
            strings.push(
              expr.head.text,
              ...expr.templateSpans.map((s) => s.literal.text),
            );
          else if (str(expr) !== null) strings.push(str(expr));
          for (const s of strings) {
            for (const match of s.matchAll(
              /(?:[a-z-]+:)*[\w-]+-\[[^\]]+\]/gi,
            )) {
              // Attribute selectors such as data-[state=open] are not sizing utilities.
              if (/^data-\[|^aria-\[/i.test(match[0])) continue;
              append(
                abs,
                pos(node),
                "tsx-arbitrary-utility",
                "className",
                match[0],
                node.getText(file),
              );
            }
          }
        }
      }
    }
    ts.forEachChild(node, walk);
  };
  walk(file);
}
const files = scanFiles(frontend);
if (!files.length) throw new Error("No UI source files found");
for (const file of files) {
  try {
    const src = readFileSync(file, "utf8");
    if (/\.css$/i.test(file)) inspectCss(file, src);
    else inspectTs(file, src);
  } catch (error) {
    console.error(
      `Failed to parse ${path.relative(frontend, file)}: ${error.message}`,
    );
    process.exit(2); // a parser failure must NEVER masquerade as a clean scan
  }
}
findings.sort(
  (a, b) =>
    a.path.localeCompare(b.path) ||
    a.line - b.line ||
    a.rule.localeCompare(b.rule),
);
const grouped = new Map();
for (const f of findings) {
  const group = grouped.get(f.fingerprint);
  if (group) {
    group.count++;
    group.lines.push(f.line);
  } else grouped.set(f.fingerprint, { ...f, count: 1, lines: [f.line] });
}
const summary = {
  schema: 1,
  scanRoot: ".",
  inspectedSourceFiles: files.length,
  distinctCandidates: grouped.size,
  totalCandidates: findings.length,
  candidates: [...grouped.values()].sort(
    (a, b) => a.path.localeCompare(b.path) || a.line - b.line,
  ),
};
function jsonWrite(file, object) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(object, null, 2) + "\n");
}
function readRegistry(file) {
  const rows = JSON.parse(readFileSync(file, "utf8"));
  if (
    !Array.isArray(rows) ||
    rows.some((row) => !row || typeof row !== "object")
  )
    throw new Error(`Invalid governance registry: ${file}`);
  return rows;
}
function isApprovedException(f, exceptions) {
  return exceptions.some(
    (e) =>
      e.status === "approved" &&
      e.reason &&
      e.path === f.path &&
      e.property === f.property &&
      findingValue(f.rule, e.value) === f.value &&
      (!e.line || f.lines.some((n) => String(n) === e.line)),
  );
}
/** Only exact implemented foundation token defaults are governed. */
function isGovernedTokenDefault(f, requests) {
  if (
    f.rule !== "css-token-value" ||
    !/^packages\/ui-kit\/src\/foundations\/tokens\/(?:tokens|component-tokens)\.css$/.test(
      f.path,
    )
  )
    return false;
  return requests.some(
    (r) =>
      r.status === "implemented" &&
      r.track === "A" &&
      ["primitive", "semantic", "component"].includes(r.layer) &&
      r.purpose &&
      r.name === f.property &&
      findingValue(f.rule, r.value) === f.value,
  );
}
let added = [];
let governedTokenDefaults = [];
if (command === "baseline") {
  if (baselinePath === defaultBaseline)
    throw new Error(
      "Do not regenerate the committed baseline; use an explicit review report or temporary baseline path.",
    );
  jsonWrite(baselinePath, summary);
  console.log(
    `Style baseline saved: ${summary.totalCandidates} candidates (${summary.distinctCandidates} distinct), ${summary.inspectedSourceFiles} sources, ${baselinePath}`,
  );
} else if (command === "check") {
  if (!existsSync(baselinePath)) {
    console.error(`Missing frozen baseline: ${baselinePath}`);
    process.exit(2);
  }
  for (const required of [exceptionsPath, tokenRequestsPath]) {
    if (!existsSync(required)) {
      console.error(`Missing design-system governance registry: ${required}`);
      process.exit(2);
    }
  }
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
  if (baseline.schema !== 1) {
    console.error("Incompatible style audit baseline schema");
    process.exit(2);
  }
  // Compare old schema-1 records using the same canonical value as the scan.
  // Preserve the frozen file and sum counts if whitespace-only variants merge.
  const past = new Map();
  for (const f of baseline.candidates) {
    const key = f.rule.startsWith("css-")
      ? fingerprint(f.path, f.rule, f.property, f.value)
      : f.fingerprint;
    past.set(key, (past.get(key) ?? 0) + f.count);
  }
  const exceptions = existsSync(exceptionsPath)
    ? readRegistry(exceptionsPath)
    : [];
  const requests = existsSync(tokenRequestsPath)
    ? readRegistry(tokenRequestsPath)
    : [];
  added = summary.candidates.flatMap((f) => {
    const increase = f.count - (past.get(f.fingerprint) ?? 0);
    if (increase <= 0 || isApprovedException(f, exceptions)) return [];
    if (isGovernedTokenDefault(f, requests)) {
      governedTokenDefaults.push({ ...f, newInstances: increase });
      return [];
    }
    return [{ ...f, newInstances: increase }];
  });
  console.log(
    `Style audit: ${summary.totalCandidates} existing/changed candidate instances; ${governedTokenDefaults.length} exact governed token defaults; ${added.reduce((n, f) => n + f.newInstances, 0)} unapproved new instances.`,
  );
  for (const f of added.slice(0, 30))
    console.log(
      `  NEW ${f.path}:${f.line} ${f.rule} ${f.property}: ${f.value} (x${f.newInstances})`,
    );
  if (added.length > 30)
    console.log(
      `  ...${added.length - 30} more groups; use --report to view all`,
    );
}
if (reportPath)
  jsonWrite(reportPath, {
    ...summary,
    governedTokenDefaults,
    newUnapproved: added,
  });
if (command === "scan")
  console.log(
    JSON.stringify(
      {
        files: summary.inspectedSourceFiles,
        candidates: summary.totalCandidates,
        groups: summary.distinctCandidates,
      },
      null,
      2,
    ),
  );
if (command === "check" && added.length) process.exitCode = 1;
