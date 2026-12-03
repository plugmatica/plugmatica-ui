#!/usr/bin/env node
/** Verify the built CSS in Chromium without adding a test dependency or
 * downloading a browser. CDP uses private pipes, not a listening socket. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runGeometryFixtures } from "./fixtures.mjs";
import { withChromium } from "./chromium.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
// Compile the actual internal DOM helper rather than duplicating its arithmetic
// in fixtures. TypeScript is already a pinned workspace dev dependency.
const ts = createRequire(import.meta.url)("typescript");
const textareaHelper = ts.transpileModule(
  readFileSync(
    path.join(
      root,
      "packages/ui-kit/src/components/ui/textarea/resizeTextarea.ts",
    ),
    "utf8",
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  },
).outputText;
const tabHelper = ts.transpileModule(
  readFileSync(
    path.join(
      root,
      "packages/ui-kit/src/components/navigation/tabs/tabOverflow.ts",
    ),
    "utf8",
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  },
).outputText;
const args = process.argv.slice(2);
assert(
  args.length === 0 || (args.length === 2 && args[0] === "--css-dir"),
  "Usage: node scripts/geometry/verify.mjs [--css-dir DIR]",
);
// Graph copies this stylesheet unchanged into its published dist.
const graphCss = readFileSync(
  path.join(root, "packages/graph/src/styles.css"),
  "utf8",
);
// Data Viz also publishes its source stylesheet unchanged.
const dataVizCss = readFileSync(
  path.join(root, "packages/data-viz/src/styles.css"),
  "utf8",
);
const cssDir = args.length
  ? path.resolve(args[1])
  : path.join(root, "packages/ui-kit/dist");
await withChromium("Geometry", async (send) => {
  const { targetId } = await send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width: 960, height: 800, deviceScaleFactor: 1, mobile: false },
    sessionId,
  );
  let total = 0;
  let failed = 0;
  for (const stylesheet of ["components.css", "styles.css"]) {
    const css = readFileSync(path.join(cssDir, stylesheet), "utf8");
    assert(
      css.includes(".pm-toast"),
      `${stylesheet}: missing compiled component CSS; build UI Kit first`,
    );
    // Do not navigate to external sites or serve a network endpoint. Inject
    // the built stylesheet and run the same isolated DOM fixtures in each pass.
    const expression = `document.documentElement.removeAttribute('dir'); document.documentElement.removeAttribute('data-theme'); document.head.replaceChildren(); document.body.replaceChildren(); { const style=document.createElement('style');style.textContent=${JSON.stringify(css + "\n" + graphCss + "\n" + dataVizCss)};document.head.append(style); } (() => { const exports = {}; ${textareaHelper} ${tabHelper} return (${runGeometryFixtures.toString()})(exports); })()`;
    const response = await send(
      "Runtime.evaluate",
      { expression, returnByValue: true },
      sessionId,
    );
    assert(
      !response.exceptionDetails,
      `${stylesheet}: browser script failed: ${JSON.stringify(response.exceptionDetails)}`,
    );
    const report = response.result.value;
    assert(
      report.cases > 0 && Array.isArray(report.failures),
      "Invalid browser report",
    );
    total += report.cases;
    failed += report.failures.length;
    console.log(
      `${stylesheet}: ${report.cases - report.failures.length}/${report.cases} cases passed`,
    );
    for (const failure of report.failures.slice(0, 30))
      console.error(`  ${failure}`);
    if (report.failures.length > 30)
      console.error(`  ... ${report.failures.length - 30} more failures`);
  }
  assert.equal(failed, 0, `${failed}/${total} geometry cases failed`);
  console.log(`Geometry PASS: ${total}/${total} cases`);
});
