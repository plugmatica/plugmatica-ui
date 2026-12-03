#!/usr/bin/env node
// One source-documentation audit for the two public component catalogues.
// Package-specific policies remain explicit; no independent parser forks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
if (
  argv.length !== 2 ||
  argv[0] !== "--package" ||
  !["ui-kit", "data-viz"].includes(argv[1])
) {
  throw new Error(
    "Usage: node audit-public-component-docs.mjs --package ui-kit|data-viz",
  );
}
const owner = argv[1];
const isUiKit = owner === "ui-kit";
const root = fileURLToPath(new URL(`../packages/${owner}/`, import.meta.url));
const componentsRoot = path.join(root, "src", "components");
const sourceRoot = path.join(root, "src");
const advanced = new Set(["extension-host", "patterns/slot-frame"]);
const documentedByParent = new Set([
  "ui/input/number",
  "ui/input/otp",
  "ui/input/password",
  "ui/input/search",
]);
const exists = (file) => fs.existsSync(file);
const read = (file) => fs.readFileSync(file, "utf8");
const relative = (file) =>
  path.relative(componentsRoot, file).split(path.sep).join("/");

function resolveExport(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]) {
    if (exists(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function exportedComponentDirectories() {
  const seen = new Set();
  const exported = new Set();
  function walkBarrel(file) {
    if (seen.has(file) || !exists(file)) return;
    seen.add(file);
    const source = read(file);
    const specifiers = new Set();
    for (const pattern of [
      /export\s+(?:type\s+)?\*\s+from\s+["'](\.[^"']+)["']/g,
      /export\s+(?:type\s+)?\{[\s\S]*?\}\s+from\s+["'](\.[^"']+)["']/g,
    ])
      for (const match of source.matchAll(pattern)) specifiers.add(match[1]);
    for (const specifier of specifiers) {
      const target = resolveExport(file, specifier);
      if (!target || !target.startsWith(`${componentsRoot}${path.sep}`))
        continue;
      const dir = path.dirname(target);
      if (dir !== componentsRoot) exported.add(relative(dir));
      if (/index\.(?:ts|tsx)$/.test(target)) walkBarrel(target);
    }
  }
  walkBarrel(
    isUiKit
      ? path.join(componentsRoot, "index.ts")
      : path.join(sourceRoot, "index.ts"),
  );
  return [...exported].sort();
}

const missing = [];
const qualityIssues = [];
let guides = 0;
let demos = 0;
for (const rel of exportedComponentDirectories()) {
  if (
    !rel ||
    rel.includes("/demo") ||
    (isUiKit &&
      (advanced.has(rel) ||
        [...advanced].some((name) => rel.startsWith(`${name}/`)) ||
        documentedByParent.has(rel)))
  )
    continue;
  const dir = path.join(componentsRoot, rel);
  if (!exists(dir)) continue;
  if (
    !fs
      .readdirSync(dir, { withFileTypes: true })
      .some(
        (entry) =>
          entry.isFile() &&
          /\.(?:tsx|ts)$/.test(entry.name) &&
          !/^index\./.test(entry.name),
      )
  )
    continue;

  const guide = path.join(dir, "index.md");
  if (!exists(guide)) {
    missing.push(rel);
    continue;
  }
  guides += 1;
  const source = read(guide);
  if (isUiKit) {
    // Authored metadata and accessibility remain part of the public docs contract.
    for (const [label, pattern] of [
      ["title", /^title:\s*.+$/m],
      ["category", /^category:\s*.+$/m],
      ["description", /^description:\s*.+$/m],
      ["sidebar position", /^sidebar_position:\s*\d+\s*$/m],
      ["accessibility", /^#{2,3}\s+Accessibility(?: model)?\s*$/m],
    ])
      if (!pattern.test(source))
        qualityIssues.push(`${rel}: missing ${label} documentation`);
  }
  if (!/^#{2,3}\s+API reference\s*$/im.test(source))
    qualityIssues.push(
      `${rel}: component guide must contain an API reference section`,
    );
  if (!/^#{2,3}\s+(?:When to use|Usage)\b/im.test(source))
    qualityIssues.push(
      `${rel}: component guide must contain explicit usage guidance`,
    );

  // One marker grammar for the generated component docs; UI Kit additionally
  // requires authored names/descriptions because its catalogue shows demo cards.
  const markers = [...source.matchAll(/^\{\{([^}]+)\}\}\s*$/gm)]
    .map((match) =>
      Object.fromEntries(
        [...match[1].matchAll(/([\w-]+)\s*:\s*"([^"]*)"/g)].map((pair) => [
          pair[1],
          pair[2],
        ]),
      ),
    )
    .filter((marker) => marker.src);
  if (!markers.length)
    qualityIssues.push(
      `${rel}: component guide must expose at least one visible demo`,
    );

  const referenced = new Set(markers.map((marker) => marker.src));
  for (const { src, title, description } of markers) {
    const sourceFile = path.join(componentsRoot, `${src}.tsx`);
    if (!exists(sourceFile))
      qualityIssues.push(
        `${rel}: referenced demo source is missing: ${src}.tsx`,
      );
    if (isUiKit && (!title?.trim() || !description?.trim()))
      qualityIssues.push(
        `${rel}: demo marker must own a nonempty title and description: ${src}`,
      );
    if (
      exists(sourceFile) &&
      (!isUiKit || (title?.trim() && description?.trim()))
    )
      demos += 1;
    if (isUiKit && exists(sourceFile)) {
      // A runnable demo must consume the shipping UI Kit API, not another
      // component's private implementation (demo-local imports are allowed).
      const text = read(sourceFile);
      for (const match of text.matchAll(
        /(?:import|export)\s+[\s\S]*?\s+from\s+["'](\.[^"']+)["']/g,
      )) {
        const target = resolveExport(sourceFile, match[1]);
        if (
          target &&
          target.startsWith(`${componentsRoot}${path.sep}`) &&
          !target.startsWith(`${path.dirname(sourceFile)}${path.sep}`)
        ) {
          qualityIssues.push(
            `${rel}: demo ${src} imports private component source ${match[1]}`,
          );
        }
      }
    }
  }
  const demoDir = path.join(dir, "demo");
  if (exists(demoDir))
    for (const entry of fs.readdirSync(demoDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".tsx")) continue;
      const demo = relative(path.join(demoDir, entry.name.slice(0, -4)));
      if (!referenced.has(demo))
        qualityIssues.push(
          `${rel}: demo exists but is not visible from the component guide: ${demo}`,
        );
    }
}

if (isUiKit)
  for (const required of ["surfaces/panel", "surfaces/settings-section"]) {
    if (
      !exists(path.join(componentsRoot, required, "index.md")) &&
      !missing.includes(required)
    )
      missing.push(required);
  }
if (missing.length || qualityIssues.length) {
  const label = isUiKit ? "UI-kit" : "Data Viz";
  if (missing.length) {
    console.error(`Public ${label} components missing source documentation:`);
    for (const item of missing.sort()) console.error(`  - ${item}`);
  }
  if (qualityIssues.length) {
    console.error(`Public ${label} component documentation quality issues:`);
    for (const item of qualityIssues.sort()) console.error(`  - ${item}`);
  }
  console.error(
    isUiKit
      ? "Classify genuine host/advanced APIs explicitly instead of silently skipping them."
      : "Exact TypeScript contracts belong in TypeDoc; keep component guides focused on usage, demos and developer guidance.",
  );
  process.exitCode = 1;
} else {
  console.log(
    `Public ${isUiKit ? "UI-kit" : "Data Viz"} documentation coverage OK (${guides} component guides, ${demos} visible demos, API-reference + usage guidance enforced).`,
  );
}
