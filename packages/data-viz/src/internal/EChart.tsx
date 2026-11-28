import * as React from "react";
import { useUiI18n } from "@plugmatica/ui-kit";
import type { InternalChartInstance } from "./engine";
import { loadInternalChartEngine } from "./engine-loader";
import { observeChartTheme } from "./theme-observer";

export type InternalOptionFactory = (
  element: HTMLElement,
) => Record<string, unknown>;

export function EChart({
  label,
  description,
  height = 300,
  option,
}: {
  label: string;
  description: string;
  height?: number;
  option: InternalOptionFactory;
}) {
  const { t } = useUiI18n();
  const ref = React.useRef<HTMLDivElement>(null);
  const optionRef = React.useRef(option);
  const renderRef = React.useRef<(() => void) | null>(null);
  const [failed, setFailed] = React.useState(false);

  // Keep renderer identity stable across normal React rerenders. The latest
  // option factory is read from a ref and applied to the existing chart.
  optionRef.current = option;

  React.useEffect(() => {
    renderRef.current?.();
  }, [option]);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let disposed = false;
    let chart: InternalChartInstance | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let resizeFrame: number | undefined;
    let disconnectThemeObserver: (() => void) | undefined;
    const mediaQueries = [
      window.matchMedia?.("(prefers-color-scheme: dark)"),
      window.matchMedia?.("(prefers-reduced-motion: reduce)"),
    ].filter(Boolean) as MediaQueryList[];

    const render = () => {
      if (!chart || !ref.current || disposed) return;
      chart.setOption(optionRef.current(ref.current), { notMerge: true });
    };
    renderRef.current = render;

    void loadInternalChartEngine()
      .then(({ initInternalChart }) => {
        if (disposed || !ref.current) return;
        chart = initInternalChart(ref.current);
        render();

        if (typeof ResizeObserver !== "undefined") {
          let lastWidth = ref.current.clientWidth;
          let lastHeight = ref.current.clientHeight;

          const applyResize = () => {
            resizeFrame = undefined;
            const target = ref.current;
            if (!chart || !target || disposed) return;

            const nextWidth = target.clientWidth;
            const nextHeight = target.clientHeight;
            if (nextWidth === lastWidth && nextHeight === lastHeight) return;

            lastWidth = nextWidth;
            lastHeight = nextHeight;
            chart.resize();
            render();
          };

          const scheduleResize = () => {
            if (resizeFrame != null) return;
            resizeFrame =
              typeof window.requestAnimationFrame === "function"
                ? window.requestAnimationFrame(applyResize)
                : window.setTimeout(applyResize, 0);
          };

          // ResizeObserver callbacks run during layout delivery. ECharts writes
          // canvas dimensions when resize() is called, so perform that work on
          // the next frame instead of mutating layout from inside the observer
          // callback. This prevents browser ResizeObserver loop warnings when
          // many responsive charts are mounted together (for example, docs
          // galleries and dense dashboards).
          resizeObserver = new ResizeObserver(scheduleResize);
          resizeObserver.observe(ref.current);
        }

        // A dashboard can override the theme on any ancestor, not just <html>.
        // Observe the actual token-inheritance chain of this specific chart.
        disconnectThemeObserver = observeChartTheme(ref.current, render);
        for (const query of mediaQueries)
          query.addEventListener("change", render);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });

    return () => {
      disposed = true;
      renderRef.current = null;
      resizeObserver?.disconnect();
      if (resizeFrame != null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(resizeFrame);
        } else {
          window.clearTimeout(resizeFrame);
        }
      }
      disconnectThemeObserver?.();
      for (const query of mediaQueries)
        query.removeEventListener("change", render);
      chart?.dispose();
    };
  }, []);

  if (failed) {
    return (
      <div
        role="alert"
        className="pm-data-viz-state"
        data-state="error"
        style={{ minHeight: height, height }}
      >
        <span className="pm-data-viz-state-mark" aria-hidden="true" />
        <span className="pm-data-viz-state-message">
          {t("dataViz.unavailable")}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${label}. ${description}`}
      data-slot="data-viz-chart"
      style={{ width: "100%", minHeight: height, height }}
    />
  );
}
