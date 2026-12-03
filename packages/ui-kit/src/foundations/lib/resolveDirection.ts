/** Resolves inline direction for nested controls and portalled content.
 * HTML dir is inherited in real browsers, but test DOM implementations do not
 * consistently expose that inheritance via getComputedStyle(input).direction.
 * Prefer the closest explicit direction; CSS-only hosts use computed style.
 */
export function resolveElementDirection(
  target: Element | null | undefined,
): "ltr" | "rtl" {
  if (!target) return "ltr";
  const explicit = target.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (explicit === "ltr" || explicit === "rtl") return explicit;
  const computed =
    target.ownerDocument.defaultView?.getComputedStyle(target).direction;
  return computed === "rtl" ? "rtl" : "ltr";
}
