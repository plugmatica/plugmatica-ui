/**
 * Resolve an ordinary anchor to a host-router path without taking over native
 * document, off-origin, or same-document fragment navigation.
 *
 * This is intentionally router-independent. The runtime shell remains the
 * authority for mount/context boundaries when its navigator is invoked.
 * @internal
 */
export function clientNavigationPath(
  href: string,
  currentHref: string,
): string | null {
  try {
    const current = new URL(currentHref);
    const target = new URL(href, current);
    if (
      (target.protocol !== "http:" && target.protocol !== "https:") ||
      target.origin !== current.origin
    ) {
      return null;
    }
    // A same-document fragment is a native scroll/history action. URL.hash
    // normalizes a bare `#` to an empty string, but that still means "scroll
    // to the top" and must not be swallowed by the SPA router.
    const explicitEmptyFragment = href.trim().endsWith("#");
    if (
      target.pathname === current.pathname &&
      target.search === current.search &&
      (target.hash || explicitEmptyFragment)
    ) {
      return null;
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    // Bad hrefs must not bring down the host's click handler.
    return null;
  }
}
