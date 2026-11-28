/** Resolves the visual inline direction for keyboard navigation.
 * An explicit ancestor `dir` is honoured in JSDOM and browsers; CSS direction
 * is used when the host sets RTL through styles instead of HTML attributes.
 */
export function isRtlCalendarTarget(target: Element): boolean {
  const explicit = target.closest("[dir]")?.getAttribute("dir");
  if (explicit === "rtl") return true;
  if (explicit === "ltr") return false;
  return getComputedStyle(target).direction === "rtl";
}
