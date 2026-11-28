import * as React from "react";
import { Button, Card, Grid, Stack, Text } from "@plugmatica/ui-kit";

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
    const read = () => setRows(root.dataset.pmGridRowSizes?.replaceAll(",", " + ") || "measuring");
    read();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-pm-grid-row-sizes"] });
    return () => observer.disconnect();
  }, []);

  return (
    <Stack gap="md" align="stretch" className="w-full min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outlined" disabled={itemCount <= MIN_ITEMS} onClick={() => setItemCount((count) => Math.max(MIN_ITEMS, count - 1))}>
          Remove item
        </Button>
        <Button size="sm" variant="outlined" disabled={itemCount >= MAX_ITEMS} onClick={() => setItemCount((count) => Math.min(MAX_ITEMS, count + 1))}>
          Add item
        </Button>
        <Text>{itemCount} live items</Text>
      </div>
      <label htmlFor={sliderId} className="grid gap-1 text-sm">
        <span>Requested grid width: {requestedWidth}px</span>
        <input
          id={sliderId}
          type="range"
          min={320}
          max={1080}
          step={20}
          value={requestedWidth}
          onChange={(event) => setRequestedWidth(Number(event.currentTarget.value))}
          aria-controls={gridId}
        />
      </label>
      <Text color="muted">Measured row distribution: {rows}. Resize or add/remove an item to see the count-aware layout.</Text>
      <div className="max-w-full min-w-0" style={{ width: `${requestedWidth}px` }}>
        <Grid ref={gridRef} id={gridId} layout="balanced" minItemWidth={220} maxItemWidth={480} gap="md">
          {Array.from({ length: itemCount }, (_, index) => (
            <Card key={index} className="min-w-0 p-3">
              <Text weight="semibold">Metric {index + 1}</Text>
              <Text>{index % 4 === 2 ? "Extra detail makes this item taller, while its row shares the available height." : "Count-aware item"}</Text>
            </Card>
          ))}
        </Grid>
      </div>
    </Stack>
  );
}
