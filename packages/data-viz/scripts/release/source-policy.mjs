/** Dependency-free Data Viz source policy. Built and downstream acceptance are separate gates. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceExtension = /\.[cm]?[jt]sx?$/;
const ignored = new Set([
  "node_modules",
  "dist",
  "build",
  ".git",
  ".turbo",
  "coverage",
]);
const engineImport =
  /^(?:echarts(?:\/|$)|echarts-for-react(?:\/|$)|zrender(?:\/|$))/;
const relative = (root, file) =>
  path.relative(root, file).split(path.sep).join("/");
const read = (file) => fs.readFileSync(file, "utf8");

function requiredDirectory(directory, label) {
  assert(
    typeof directory === "string" && path.isAbsolute(directory),
    `${label} must be an absolute path`,
  );
  assert(
    fs.existsSync(directory) && fs.lstatSync(directory).isDirectory(),
    `${label} directory does not exist or is a symlink: ${directory}`,
  );
  assert.equal(
    fs.realpathSync(directory),
    path.resolve(directory),
    `${label} must not traverse a symlink: ${directory}`,
  );
  return path.resolve(directory);
}
function walk(directory) {
  const files = [];
  for (const entry of fs
    .readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    if (ignored.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    assert(
      !entry.isSymbolicLink(),
      `Verification input must not hide source behind a symlink: ${file}`,
    );
    if (entry.isDirectory()) files.push(...walk(file));
    else if (entry.isFile()) files.push(file);
  }
  return files;
}

/** Static literal imports only; the compiler remains the authoritative AST boundary check. */
export function literalImports(source) {
  // Mask comments without removing line breaks or quoted literals. In particular a
  // URL or a // inside a module string is not treated as a source comment.
  const literalSpans = [];
  const clean = source.replace(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g,
    (match, literal, offset) => {
      if (literal) {
        literalSpans.push([offset, offset + match.length]);
        return literal;
      }
      return match.replace(/[^\r\n]/g, " ");
    },
  );
  const result = [];
  const pattern =
    /\b(?:import|export)\s+(?:type\s+)?(?:\*\s*(?:as\s+\w+\s*)?|\{[^}]*\}|[\w$]+(?:\s*,\s*(?:\{[^}]*\}|\*\s+as\s+\w+))?)\s*from\s*["'`]([^"'`]+)["'`]|\bimport\s*["'`]([^"'`]+)["'`]|\b(?:import|require)\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g;
  for (const match of clean.matchAll(pattern)) {
    // Example source strings are not executable imports. Nonliteral dynamic
    // modules/template expressions belong to the installed compiler/bundler gate.
    if (
      literalSpans.some(
        ([start, end]) => match.index > start && match.index < end,
      )
    )
      continue;
    const raw = match[1] ?? match[2] ?? match[3];
    if (raw.includes("${")) continue;
    const specifier = raw.replace(
      /\\(?:u\{([a-f0-9]+)\}|u([a-f0-9]{4})|x([a-f0-9]{2})|(\r?\n)|(.))/gi,
      (_match, point, unicode, hex, newline, escaped) => {
        if (point || unicode || hex)
          return String.fromCodePoint(
            Number.parseInt(point ?? unicode ?? hex, 16),
          );
        if (newline) return "";
        return (
          { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", 0: "\0" }[
            escaped
          ] ?? escaped
        );
      },
    );
    result.push({ specifier, statement: match[0] });
  }
  return result;
}

export function auditPackageSource(packageRoot) {
  packageRoot = requiredDirectory(packageRoot, "Data Viz package");
  const manifest = JSON.parse(read(path.join(packageRoot, "package.json")));
  assert.equal(
    manifest.name,
    "@plugmatica/data-viz",
    "Wrong Data Viz source owner",
  );
  const sourceRoot = requiredDirectory(
    path.join(packageRoot, "src"),
    "Data Viz source",
  );
  const engineFile = path.join(sourceRoot, "internal/engine.ts");
  assert(fs.existsSync(engineFile), "Data Viz internal/engine.ts is missing");
  const sources = walk(sourceRoot).filter((file) => sourceExtension.test(file));
  assert(
    sources.length > 0,
    "Data Viz source policy cannot pass with zero sources",
  );
  const issues = [];
  for (const file of sources)
    for (const { specifier } of literalImports(read(file))) {
      if (file !== engineFile && engineImport.test(specifier))
        issues.push(
          `${relative(packageRoot, file)} imports the private engine directly (${specifier})`,
        );
      if (file === engineFile && specifier === "echarts")
        issues.push("engine.ts imports the full ECharts entrypoint");
    }
  const modular = new Set(
    literalImports(read(engineFile)).map((value) => value.specifier),
  );
  for (const name of [
    "echarts/core",
    "echarts/charts",
    "echarts/components",
    "echarts/renderers",
  ]) {
    if (!modular.has(name))
      issues.push(`engine.ts is missing modular import ${name}`);
  }
  return {
    status: issues.length ? "FAIL" : "PASS",
    sources: sources.length,
    issues,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  assert.equal(
    process.argv.length,
    2,
    "Usage: node scripts/release/source-policy.mjs (no downstream options)",
  );
  const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
  const result = auditPackageSource(path.resolve(packageRoot));
  assert.equal(
    result.status,
    "PASS",
    `Data Viz engine boundary failed:\n${result.issues.join("\n")}`,
  );
  console.log(
    `Data Viz source engine boundary PASS (${result.sources} sources). Built and downstream checks NOT_RUN.`,
  );
}
