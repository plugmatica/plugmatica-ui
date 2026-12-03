// Internal DOM sizing helper, also exercised by the browser geometry suite.
const heightProperty = "--_pm-textarea-auto-height";
const overflowProperty = "--_pm-textarea-auto-overflow";

export function resetTextareaResize(textarea: HTMLTextAreaElement) {
  textarea.style.removeProperty(heightProperty);
  textarea.style.removeProperty(overflowProperty);
}

export function resizeTextarea(
  textarea: HTMLTextAreaElement,
  minRows: number,
  maxRows?: number,
) {
  const view = textarea.ownerDocument.defaultView;
  if (!view) return;
  const scrollTop = textarea.scrollTop;
  // Collapse the field independently of native rows and remove the scrollbar
  // while measuring; otherwise its width can create spurious wrapped lines.
  textarea.style.setProperty(heightProperty, "0px");
  textarea.style.setProperty(overflowProperty, "hidden");
  try {
    const style = view.getComputedStyle(textarea);
    const px = (value: string) => Number.parseFloat(value) || 0;
    const lineHeight = px(style.lineHeight) || 24;
    const borders = px(style.borderTopWidth) + px(style.borderBottomWidth);
    const chrome = px(style.paddingTop) + px(style.paddingBottom) + borders;
    const minimum = Math.max(1, minRows) * lineHeight + chrome;
    const maximum =
      maxRows === undefined
        ? Infinity
        : Math.max(minimum, Math.max(1, maxRows) * lineHeight + chrome);
    // scrollHeight includes padding but excludes the borders of a border-box.
    const height = Math.min(
      Math.max(Math.ceil(textarea.scrollHeight + borders), minimum),
      maximum,
    );
    textarea.style.setProperty(heightProperty, `${height}px`);
  } finally {
    textarea.style.removeProperty(overflowProperty);
    textarea.scrollTop = scrollTop;
  }
}
