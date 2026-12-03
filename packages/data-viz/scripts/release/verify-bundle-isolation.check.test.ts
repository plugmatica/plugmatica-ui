import { test } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

test("verify bundle isolation contract", async () => {
  const packageRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
  );
  const frontendRoot = path.resolve(packageRoot, "../..");

  const dist = path.join(packageRoot, "dist");
  if (!fs.existsSync(dist))
    throw new Error(
      "Data Viz dist is missing. Run `pnpm --filter @plugmatica/data-viz build` first.",
    );

  const entry = path.join(dist, "index.js");
  if (!fs.existsSync(entry))
    throw new Error("Data Viz dist/index.js is missing.");
  const entrySource = fs.readFileSync(entry, "utf8");
  const entryBudget = Number(
    process.env.DATA_VIZ_ENTRY_BUDGET_BYTES || 100_000,
  );
  const entryBytes = fs.statSync(entry).size;
  if (entryBytes > entryBudget) {
    throw new Error(
      `Data Viz entry is ${entryBytes} bytes, above the ${entryBudget}-byte lazy-entry budget. ECharts may have leaked into the eager package entry.`,
    );
  }
  if (
    /Apache ECharts|zrender|echarts\/core|echarts\/charts/.test(entrySource)
  ) {
    throw new Error(
      "Data Viz eager dist/index.js contains ECharts engine markers; Stat-only consumers would pay the engine cost.",
    );
  }

  const jsFiles = walkJs(dist);
  const dynamicImports = [];
  for (const file of jsFiles) {
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(
      /import\(\s*["'](\.\/[^"']+\.js)["']\s*\)/g,
    )) {
      dynamicImports.push({ importer: file, specifier: match[1] });
    }
  }
  if (!dynamicImports.length)
    throw new Error(
      "Data Viz build has no local dynamic JS import; the ECharts engine is no longer lazy-loaded.",
    );

  const dynamicTargets = new Set(
    dynamicImports.map(({ importer, specifier }) =>
      path.resolve(path.dirname(importer), specifier),
    ),
  );
  const engineTargets = [...dynamicTargets].filter((file) => {
    if (!fs.existsSync(file)) return false;
    const source = fs.readFileSync(file, "utf8");
    return (
      /Apache ECharts|zrender|ECharts|CanvasPainter|echarts/.test(source) ||
      fs.statSync(file).size > entryBytes * 2
    );
  });
  if (!engineTargets.length) {
    throw new Error(
      "Could not identify a lazy engine chunk in Data Viz output. Inspect tsup splitting before release.",
    );
  }
  for (const target of engineTargets) {
    if (path.resolve(target) === path.resolve(entry))
      throw new Error("ECharts engine resolved to the eager index chunk.");
  }

  console.log(
    `Data Viz bundle isolation passed: eager entry ${entryBytes} bytes; ${engineTargets.length} lazy engine chunk${engineTargets.length === 1 ? "" : "s"} identified.`,
  );

  function walkJs(dir) {
    const result = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const target = path.join(dir, entry.name);
      if (entry.isDirectory()) result.push(...walkJs(target));
      else if (entry.isFile() && /\.[cm]?js$/.test(entry.name))
        result.push(target);
    }
    return result;
  }
});
