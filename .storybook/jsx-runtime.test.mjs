// Installed compiler regression, not a browser harness. Run after frozen install.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { test } from "node:test";
import { transformWithEsbuild } from "vite";
import { renderToStaticMarkup } from "react-dom/server";
import config from "./main.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const inputs = [
  ".storybook/providers.tsx",
  ".storybook/preview.tsx",
  ".storybook/example-panels.tsx",
  ".storybook/ApiReference.tsx",
  "packages/ui-kit/src/components/ui/button/demo/basic.tsx",
  "packages/ui-kit/src/components/form/demo/shared-context.tsx",
  "packages/data-viz/src/components/area-chart/demo/basic.tsx",
  "packages/graph/src/demo/canvas-controls.tsx",
];

for (const configType of ["DEVELOPMENT", "PRODUCTION"]) {
  test(`${configType}: Vite compiles real workshop sources using automatic JSX`, async () => {
    // Exercise the actual workshop override, including an incoming classic
    // compiler setting, without starting a server or using browser automation.
    const final = await config.viteFinal(
      { root, esbuild: { jsx: "transform" } },
      { configType },
    );
    assert.equal(final.esbuild.jsx, "automatic");
    assert.equal(final.esbuild.jsxImportSource, "react");
    for (const relative of inputs) {
      const filename = path.join(root, relative);
      const result = await transformWithEsbuild(
        readFileSync(filename, "utf8"),
        filename,
        final.esbuild,
      );
      assert.match(result.code, /react\/jsx(?:-dev)?-runtime/, relative);
    }
    // Render a component deliberately lacking a React import. The old classic
    // transform emits an unbound React.createElement call here.
    const probe = await transformWithEsbuild(
      "export default function Probe() { return <button>Workshop JSX</button>; }",
      path.join(root, ".storybook/__jsx_runtime_probe.tsx"),
      { ...final.esbuild, format: "cjs" },
    );
    const module = { exports: {} };
    Function(
      "require",
      "module",
      "exports",
      probe.code,
    )(require, module, module.exports);
    assert.equal(
      renderToStaticMarkup(module.exports.default()),
      "<button>Workshop JSX</button>",
    );
  });
}
