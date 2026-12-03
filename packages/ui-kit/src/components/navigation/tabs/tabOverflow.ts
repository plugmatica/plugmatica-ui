export function readTabOverflow(shell: HTMLElement, list: HTMLElement) {
  const max = Math.max(0, list.scrollWidth - list.clientWidth);
  const rtl =
    list.ownerDocument.defaultView?.getComputedStyle(list).direction === "rtl";
  const position = Math.max(
    0,
    Math.min(max, rtl ? -list.scrollLeft : list.scrollLeft),
  );
  return {
    visible: list.scrollWidth > shell.clientWidth + 1,
    before: position > 1,
    after: position < max - 1,
  };
}

export function scrollTabs(list: HTMLElement, step: -1 | 1) {
  const rtl =
    list.ownerDocument.defaultView?.getComputedStyle(list).direction === "rtl";
  list.scrollBy({
    left: list.clientWidth * step * (rtl ? -1 : 1),
    behavior: "auto",
  });
}

/** Reveal inside the list without scrolling an enclosing dialog or page. */
export function revealTab(list: HTMLElement, tab: HTMLElement | null) {
  if (!tab) return;
  const view = list.getBoundingClientRect();
  const start = view.left + list.clientLeft;
  const end = start + list.clientWidth;
  const bounds = tab.getBoundingClientRect();
  const rtl =
    list.ownerDocument.defaultView?.getComputedStyle(list).direction === "rtl";
  // At the first tab, reveal the leading list padding as well as the label.
  if (tab === list.firstElementChild) {
    if (Math.abs(list.scrollLeft) > 1)
      list.scrollBy({ left: -list.scrollLeft, behavior: "auto" });
    return;
  }
  let delta = 0;
  if (bounds.width > list.clientWidth)
    delta = rtl ? bounds.right - end : bounds.left - start;
  else if (bounds.left < start) delta = bounds.left - start;
  else if (bounds.right > end) delta = bounds.right - end;
  if (Math.abs(delta) > 1) list.scrollBy({ left: delta, behavior: "auto" });
}
