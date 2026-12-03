import { test } from "vitest";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { npmEnvironment } from "../../../scripts/npm-environment.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

test("verify public boundary contract", async () => {
  const packageRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  );
  const sourceRoot = path.join(packageRoot, "src");
  const dist = path.join(packageRoot, "dist");
  if (!fs.existsSync(dist))
    throw new Error("dist does not exist; run build first");

  const pkg = JSON.parse(
    fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"),
  );
  const exportKeys = Object.keys(pkg.exports ?? {}).sort();
  const supportedExports = [".", "./styles.css"];
  if (JSON.stringify(exportKeys) !== JSON.stringify(supportedExports)) {
    throw new Error(
      `Data Viz exposes unsupported package subpaths: ${exportKeys.join(", ")}. ` +
        `The public surface is intentionally limited to ${supportedExports.join(", ")}.`,
    );
  }
  if (pkg.exports?.["./styles.css"] !== "./dist/styles.css") {
    throw new Error("Data Viz ./styles.css must resolve to ./dist/styles.css.");
  }
  if (pkg.plugmatica?.stability !== "beta") {
    throw new Error(
      "Data Viz package metadata must declare Plugmatica beta stability.",
    );
  }
  const requiredSideEffects = [
    "**/*.css",
    "./src/internal/styles.ts",
    "./dist/index.js",
  ];
  for (const sideEffect of requiredSideEffects) {
    if (!pkg.sideEffects?.includes(sideEffect)) {
      throw new Error(
        `Data Viz package sideEffects must retain ${sideEffect}.`,
      );
    }
  }
  for (const required of ["index.js", "index.d.ts", "styles.css"]) {
    if (!fs.existsSync(path.join(dist, required))) {
      throw new Error(`Data Viz packed output is missing dist/${required}.`);
    }
  }

  // Styling has one source boundary, but that boundary must also work when the
  // documentation/demo tooling resolves a component source file directly instead
  // of traversing the package root. All rendering roots import the same internal
  // bootstrap; only that bootstrap may import the CSS file itself.
  const styleBootstrap = path.join(sourceRoot, "internal", "styles.ts");
  const styleBootstrapSource = fs.readFileSync(styleBootstrap, "utf8");
  if (!/import\s+["']\.\.\/styles\.css["']/.test(styleBootstrapSource)) {
    throw new Error(
      "src/internal/styles.ts must own the Data Viz stylesheet side-effect import.",
    );
  }

  const sourceIndex = fs.readFileSync(
    path.join(sourceRoot, "index.ts"),
    "utf8",
  );
  if (!/import\s+["']\.\/internal\/styles["']/.test(sourceIndex)) {
    throw new Error(
      "src/index.ts must import the shared Data Viz style bootstrap.",
    );
  }

  const styledRenderingRoots = [
    ["internal/CartesianChart.tsx", /import\s+["']\.\/styles["']/],
    ["internal/PieChartBase.tsx", /import\s+["']\.\/styles["']/],
    [
      "components/combo-chart/ComboChart.tsx",
      /import\s+["']\.\.\/\.\.\/internal\/styles["']/,
    ],
    [
      "components/stat/Stat.tsx",
      /import\s+["']\.\.\/\.\.\/internal\/styles["']/,
    ],
    [
      "components/sparkline/Sparkline.tsx",
      /import\s+["']\.\.\/\.\.\/internal\/styles["']/,
    ],
  ];
  for (const [file, pattern] of styledRenderingRoots) {
    const source = fs.readFileSync(path.join(sourceRoot, file), "utf8");
    if (!pattern.test(source)) {
      throw new Error(
        `${file} must import the shared Data Viz style bootstrap.`,
      );
    }
  }

  for (const file of walk(sourceRoot)) {
    if (file === styleBootstrap) continue;
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
    const source = fs.readFileSync(file, "utf8");
    if (/styles\.css["']/.test(source)) {
      throw new Error(
        `${relative(file)} imports styles.css directly; only src/internal/styles.ts may do so.`,
      );
    }
  }

  const declarations = [];
  visit(dist);
  const forbidden = [
    /\becharts\b/i,
    /\bzrender\b/i,
    /EChartsOption/,
    /SeriesOption/,
    /internal\//,
    /rawOptions/,
    /chartOptions/,
  ];
  const violations = [];
  for (const file of declarations) {
    const source = fs.readFileSync(file, "utf8");
    for (const pattern of forbidden) {
      if (pattern.test(source))
        violations.push(`${path.relative(packageRoot, file)}: ${pattern}`);
    }
  }
  if (violations.length) {
    throw new Error(
      `Data Viz public declarations leak implementation details:\n${violations.join("\n")}`,
    );
  }

  const noticesPath = path.join(packageRoot, "THIRD_PARTY_NOTICES.md");
  const notices = fs.readFileSync(noticesPath, "utf8");
  if (
    !/Apache ECharts/i.test(notices) ||
    !/Apache License 2\.0/i.test(notices)
  ) {
    throw new Error(
      "THIRD_PARTY_NOTICES.md must identify Apache ECharts and Apache License 2.0.",
    );
  }

  // ECharts is an npm dependency rather than copied source, so its own installed
  // package must carry the upstream licence material that ships with the dependency.
  const require = createRequire(import.meta.url);
  const echartsEntry = require.resolve("echarts/core", {
    paths: [packageRoot],
  });
  const echartsRoot = findPackageRoot(path.dirname(echartsEntry), "echarts");
  const licenceCandidates = ["LICENSE", "LICENSE.txt", "LICENSE.md"];
  if (
    !echartsRoot ||
    !licenceCandidates.some((name) =>
      fs.existsSync(path.join(echartsRoot, name)),
    )
  ) {
    throw new Error(
      "Resolved ECharts dependency does not contain an upstream licence file.",
    );
  }

  console.log("data-viz public boundary passed");

  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.name.endsWith(".d.ts")) declarations.push(file);
    }
  }

  function walk(dir) {
    const result = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const target = path.join(dir, entry.name);
      if (entry.isDirectory()) result.push(...walk(target));
      else result.push(target);
    }
    return result;
  }

  function relative(file) {
    return path.relative(packageRoot, file).split(path.sep).join("/");
  }

  function findPackageRoot(start, packageName) {
    let current = start;
    while (current !== path.dirname(current)) {
      const manifest = path.join(current, "package.json");
      if (fs.existsSync(manifest)) {
        try {
          if (
            JSON.parse(fs.readFileSync(manifest, "utf8")).name === packageName
          )
            return current;
        } catch {
          // Keep walking; a malformed unrelated manifest should not hide the dependency root.
        }
      }
      current = path.dirname(current);
    }
    return undefined;
  }
});

// Publishability and npm's *publication file list* are the only release checks
// not already owned by the public-boundary suite above. Keep these executable.
test("Data Viz npm publication is public, complete and source-less", () => {
  const packageRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  );
  const pkg = JSON.parse(
    fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"),
  );
  assert.equal(pkg.name, "@plugmatica/data-viz");
  assert.notEqual(pkg.private, true);
  assert.equal(pkg.publishConfig?.access, "public");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.exports?.["."]?.types, "./dist/index.d.ts");
  assert.equal(pkg.exports?.["."]?.import, "./dist/index.js");
  assert.ok(pkg.files?.includes("THIRD_PARTY_NOTICES.md"));
  assert.ok(pkg.peerDependencies?.["@plugmatica/ui-kit"]);
  assert.ok(pkg.dependencies?.echarts);

  // This checks what npm would actually publish, rather than the directory
  // inventory or a second implementation of the declaration/notice scanner.
  const output = execFileSync(
    "npm",
    ["pack", "--dry-run", "--json", "--ignore-scripts"],
    {
      cwd: packageRoot,
      env: npmEnvironment(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  const packed = JSON.parse(output)[0];
  assert.ok(packed?.files?.length, "npm pack returned no files");
  const names = new Set<string>(
    packed.files.map((entry: { path: string }) => entry.path),
  );
  for (const required of [
    "dist/index.js",
    "dist/index.d.ts",
    "dist/styles.css",
    "README.md",
    "LICENSE",
    "THIRD_PARTY_NOTICES.md",
    "package.json",
  ])
    assert.ok(names.has(required), `npm pack would omit ${required}`);
  for (const file of names) {
    assert.doesNotMatch(
      file,
      /^(?:src|scripts)\//,
      `npm pack exposed implementation source ${file}`,
    );
  }
});
