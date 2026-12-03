import {
  Card,
  Container,
  Select,
  Stack,
  Typography,
  type ContainerSize,
} from "@plugmatica/ui-kit";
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
    const update = () =>
      setMeasuredWidth(Math.round(preview.getBoundingClientRect().width));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(preview);
    return () => observer.disconnect();
  }, [size]);

  const selected = sizeOptions.find((option) => option.value === size)!;
  return (
    <Stack gap="md" role="region" aria-label="Container max-width preview">
      <Stack gap="xs" align="start">
        <Typography.Text
          as="label"
          htmlFor={selectId}
          size="sm"
          weight="medium"
        >
          Maximum content width
        </Typography.Text>
        <Select
          aria-label="Maximum content width"
          triggerProps={{ id: selectId }}
          value={size}
          options={sizeOptions.map((option) => ({
            value: option.value,
            label: `${option.value} (${option.maximum})`,
          }))}
          onValueChange={(value) => setSize(value as ContainerSize)}
        />
      </Stack>
      <Card variant="subtle" contentInset="none">
        <Container id={previewId} ref={previewRef} size={size}>
          <Card variant="outline" density="compact">
            <Typography.Text as="p" size="sm">
              <Typography.Text as="strong" size="sm" weight="semibold">
                {size}
              </Typography.Text>{" "}
              — maximum width: {selected.maximum}. Centered when the preview is
              wider than this limit.
            </Typography.Text>
          </Card>
        </Container>
      </Card>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Selected: {size}; rendered width:{" "}
        {measuredWidth === null ? "measuring" : `${measuredWidth}px`}. Several
        presets may look identical when the documentation pane is narrower than
        their maximum widths.
      </Typography.Text>
    </Stack>
  );
}
