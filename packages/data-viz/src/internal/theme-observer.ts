/**
 * Follow the element's *actual* inheritance chain, not only <html>. DataViz
 * can be mounted below a per-panel [data-theme] or class-based theme scope.
 * Attribute observation is intentionally limited to theme-bearing attributes;
 * ECharts' canvas updates must not trigger a render/observer loop.
 */
export function observeChartTheme(
  element: HTMLElement,
  onThemeChange: () => void,
): () => void {
  if (typeof MutationObserver === "undefined") return () => {};

  const observer = new MutationObserver(onThemeChange);
  for (
    let ancestor: Element | null = element;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    observer.observe(ancestor, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });
  }
  return () => observer.disconnect();
}
