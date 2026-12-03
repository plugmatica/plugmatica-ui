// Browser-only qualification host, not a library demo or a production export.
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { WorkshopProviders } from "./providers";
import { demos } from "./entries";

type Theme = "light" | "dark";
type Mode = "components" | "styles";
const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

export function startCatalogue(mode: Mode) {
  const element = document.getElementById("catalogue-root");
  if (!element) throw new Error("Missing catalogue root");
  const rootElement = element;
  const errors: string[] = [];
  let root: Root | undefined;
  window.addEventListener("error", (event) => {
    // Capture real exceptions, including a failed async module. Resource-load
    // errors for intentionally broken Avatar images are not JS exceptions.
    if (event instanceof ErrorEvent) errors.push(event.message);
  });
  window.addEventListener("unhandledrejection", (event) =>
    errors.push(message(event.reason)),
  );
  function checkStylesheet() {
    const probe = document.createElement("div");
    document.body.append(probe);
    const sizing = getComputedStyle(probe).boxSizing;
    probe.remove();
    if (sizing !== (mode === "styles" ? "border-box" : "content-box"))
      throw new Error(`Unexpected CSS reset: ${mode} / ${sizing}`);
    const stack = document.createElement("div");
    stack.className = "pm-stack";
    document.body.append(stack);
    const display = getComputedStyle(stack).display;
    stack.remove();
    if (display !== "flex") throw new Error("Missing public Stack stylesheet");
  }
  const api = {
    ids: Object.keys(demos),
    mode,
    checkStylesheet,
    async run(id: string, theme: Theme) {
      if (!Object.hasOwn(demos, id)) throw new Error(`Unknown demo: ${id}`);
      root?.unmount();
      root = undefined;
      errors.length = 0;
      document.documentElement.dataset.theme = theme;
      window.scrollTo(0, 0);
      try {
        const { default: Example } = await demos[id]();
        root = createRoot(rootElement, {
          onUncaughtError: (error) => errors.push(message(error)),
          onCaughtError: (error) => errors.push(message(error)),
          onRecoverableError: (error) => errors.push(message(error)),
        });
        flushSync(() =>
          root!.render(
            <WorkshopProviders>
              <Example />
            </WorkshopProviders>,
          ),
        );
        const charts = [
          ...rootElement.querySelectorAll('[data-slot="data-viz-chart"]'),
        ];
        await frame();
        await frame();
        // ECharts mounts asynchronously. Require real canvas content for
        // actual chart hosts, but allow the intentional loading/empty demos.
        const deadline = performance.now() + 8_000;
        for (const chart of rootElement.querySelectorAll(
          '[data-slot="data-viz-chart"]',
        ))
          if (!charts.includes(chart)) charts.push(chart);
        while (
          charts.some((chart) => !chart.querySelector("canvas")) &&
          !errors.length &&
          performance.now() < deadline
        )
          await pause(50);
        const pendingCharts = charts.filter(
          (chart) => !chart.isConnected || !chart.querySelector("canvas"),
        ).length;
        if (pendingCharts)
          errors.push(`${pendingCharts} chart host(s) did not mount a canvas`);
        if (
          !rootElement.childElementCount ||
          rootElement.getBoundingClientRect().height <= 32
        )
          errors.push("Demo did not render visible content");
        // Recheck after dynamic imports: no example may load the other reset.
        checkStylesheet();
      } catch (error) {
        errors.push(message(error));
      } finally {
        root?.unmount();
        root = undefined;
      }
      return { id, theme, errors: [...errors] };
    },
  };
  (window as unknown as { pmCatalogue: typeof api }).pmCatalogue = api;
}
