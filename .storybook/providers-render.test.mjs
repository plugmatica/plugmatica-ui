// Installed native SSR regression. No browser, test runner addon or mocks.
// Resolve the actual source provider/Tooltip using the workshop Vite aliases.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import config from "./main.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

test("workshop supplies the real TooltipProvider at its host boundary", async () => {
  const final = await config.viteFinal({ root }, { configType: "DEVELOPMENT" });
  const server = await createServer({
    ...final,
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    const { WorkshopProviders } = await server.ssrLoadModule(
      "/.storybook/providers.tsx",
    );
    const { Tooltip } = await server.ssrLoadModule(
      "/packages/ui-kit/src/index.ts",
    );
    const tooltip = createElement(
      Tooltip,
      { content: "Graph viewport hint" },
      createElement("button", { type: "button" }, "Zoom out"),
    );
    // Negative control: a tooltip without the provider must fail. Do not mask
    // the missing provider by disabling or mocking the actual Radix tooltip.
    assert.throws(
      () => renderToStaticMarkup(tooltip),
      /Tooltip.*TooltipProvider/,
    );
    const markup = renderToStaticMarkup(
      createElement(WorkshopProviders, null, tooltip),
    );
    assert.match(markup, /<button[^>]*>Zoom out<\/button>/);
  } finally {
    await server.close();
  }
});
