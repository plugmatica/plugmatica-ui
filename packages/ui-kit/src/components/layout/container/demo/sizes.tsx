import { Container, type ContainerSize } from "@plugmatica/ui-kit";
import * as React from "react";

const sizeOptions: { value: ContainerSize; maximum: string }[] = [
  { value: "sm", maximum: "36rem" },
  { value: "md", maximum: "48rem" },
  { value: "lg", maximum: "56rem" },
  { value: "xl", maximum: "72rem" },
  { value: "full", maximum: "none" },
];

export default function ContainerSizesDemo() {
  const [size, setSize] = React.useState<ContainerSize>("sm");
  const selectId = React.useId();
  const previewId = React.useId();
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);
  const previewRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const update = () => setMeasuredWidth(Math.round(preview.getBoundingClientRect().width));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(preview);
    return () => observer.disconnect();
  }, [size]);

  const selected = sizeOptions.find((option) => option.value === size)!;
  return (
    <section className="grid gap-3" aria-label="Container max-width preview">
      <label className="flex flex-wrap items-center gap-2 text-sm" htmlFor={selectId}>
        Maximum content width
        <select
          id={selectId}
          className="rounded border bg-background px-2 py-1"
          value={size}
          onChange={(event) => setSize(event.currentTarget.value as ContainerSize)}
          aria-controls={previewId}
        >
          {sizeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value} ({option.maximum})
            </option>
          ))}
        </select>
      </label>
      <div className="rounded bg-muted/30 py-3">
        <Container
          id={previewId}
          ref={previewRef}
          size={size}
          className="rounded border bg-background"
        >
          <div className="rounded bg-muted px-3 py-2 text-sm">
            <strong>{size}</strong> — maximum width: {selected.maximum}.
            Centered when the preview is wider than this limit.
          </div>
        </Container>
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        Selected: {size}; rendered width: {measuredWidth === null ? "measuring" : `${measuredWidth}px`}.
        Several presets may look identical when the documentation pane is narrower than their maximum widths.
      </p>
    </section>
  );
}
