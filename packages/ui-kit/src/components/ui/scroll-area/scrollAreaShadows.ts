/** Internal physical-edge calculation for ScrollArea's decorative shadows. */
export interface HorizontalScrollMetrics {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  direction: "ltr" | "rtl";
}

/**
 * RTL scrollLeft is negative in current Chromium/Firefox/Safari. This helper
 * clamps overscroll and reports physical left/right, not logical start/end.
 * The 4 CSS-pixel tolerance is scroll geometry noise, not visual design sizing.
 */
export function getHorizontalShadowVisibility(
  metrics: HorizontalScrollMetrics,
  threshold = 4,
): { left: boolean; right: boolean } {
  const maxOffset = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  const offset = Math.min(
    maxOffset,
    Math.max(
      0,
      metrics.direction === "rtl"
        ? Math.abs(metrics.scrollLeft)
        : metrics.scrollLeft,
    ),
  );
  return metrics.direction === "rtl"
    ? { left: maxOffset - offset > threshold, right: offset > threshold }
    : { left: offset > threshold, right: maxOffset - offset > threshold };
}
