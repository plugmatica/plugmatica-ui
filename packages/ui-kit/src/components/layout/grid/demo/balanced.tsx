import * as React from "react";
import { Button, Card, Grid, Slider, Stack, Text } from "@plugmatica/ui-kit";

const INITIAL_ITEMS = 7;
const MIN_ITEMS = 1;
const MAX_ITEMS = 15;

export default function GridBalancedDemo() {
  const [itemCount, setItemCount] = React.useState(INITIAL_ITEMS);
  const [requestedWidth, setRequestedWidth] = React.useState(880);
  const [rows, setRows] = React.useState<string>("measuring");
  const gridRef = React.useRef<HTMLDivElement>(null);
  const sliderId = React.useId();
  const gridId = React.useId();

  React.useEffect(() => {
    const root = gridRef.current;
    if (!root) return;
    const read = () =>
      setRows(
        root.dataset.pmGridRowSizes?.replaceAll(",", " + ") || "measuring",
      );
    read();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(read);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-pm-grid-row-sizes"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <Stack gap="md" fullWidth shrink>
      <Stack direction="row" align="center" gap="sm" wrap>
        <Button
          size="sm"
          variant="outlined"
          disabled={itemCount <= MIN_ITEMS}
          onClick={() =>
            setItemCount((count) => Math.max(MIN_ITEMS, count - 1))
          }
        >
          Remove item
        </Button>
        <Button
          size="sm"
          variant="outlined"
          disabled={itemCount >= MAX_ITEMS}
          onClick={() =>
            setItemCount((count) => Math.min(MAX_ITEMS, count + 1))
          }
        >
          Add item
        </Button>
        <Text>{itemCount} live items</Text>
      </Stack>
      <Stack gap="xs">
        <Text id={sliderId} size="sm">
          Requested grid width: {requestedWidth}px
        </Text>
        <Slider
          aria-labelledby={sliderId}
          aria-controls={gridId}
          min={320}
          max={1080}
          step={20}
          value={[requestedWidth]}
          onValueChange={(values) =>
            setRequestedWidth(values[0] ?? requestedWidth)
          }
        />
      </Stack>
      <Text color="muted">
        Measured row distribution: {rows}. Resize or add/remove an item to see
        the count-aware layout.
      </Text>
      <Stack width={requestedWidth} shrink>
        <Grid
          ref={gridRef}
          id={gridId}
          layout="balanced"
          minItemWidth={220}
          maxItemWidth={480}
          gap="md"
        >
          {Array.from({ length: itemCount }, (_, index) => (
            <Card key={index} density="compact">
              <Text weight="semibold">Metric {index + 1}</Text>
              <Text>
                {index % 4 === 2
                  ? "Extra detail makes this item taller, while its row shares the available height."
                  : "Count-aware item"}
              </Text>
            </Card>
          ))}
        </Grid>
      </Stack>
    </Stack>
  );
}
