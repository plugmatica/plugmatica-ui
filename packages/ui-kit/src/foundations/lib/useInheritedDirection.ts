import * as React from "react";
import { resolveElementDirection } from "./resolveDirection";

/** Resolve the host rather than a Radix root whose dir has already defaulted
 * to LTR. Explicit direction wins; observe only the ancestor chain. */
export function useInheritedDirection<T extends HTMLElement>(
  root: React.RefObject<T | null>,
  explicit?: "ltr" | "rtl",
  includeSelf = false,
): "ltr" | "rtl" | undefined {
  const [inherited, setInherited] = React.useState<"ltr" | "rtl">();
  React.useLayoutEffect(() => {
    if (explicit || !root.current) return;
    const parent = includeSelf ? root.current : root.current.parentElement;
    if (!parent) return;
    const update = () => {
      const resolved = resolveElementDirection(parent);
      // Do not override an external Radix DirectionProvider with an assumed
      // LTR when neither DOM ancestry nor CSS specifies a direction.
      setInherited(
        includeSelf || parent.closest("[dir]") || resolved === "rtl"
          ? resolved
          : undefined,
      );
    };
    update();
    const Observer = parent.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return;
    const observer = new Observer(update);
    for (
      let node: HTMLElement | null = parent;
      node;
      node = node.parentElement
    ) {
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["dir", "class", "style"],
      });
    }
    return () => observer.disconnect();
  }, [root, explicit, includeSelf]);
  return explicit ?? inherited;
}
