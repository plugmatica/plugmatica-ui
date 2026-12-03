import * as React from "react";
import { Button, NumberRange, Stack, Typography } from "@plugmatica/ui-kit";

/** Compare explicit hard bounds with temporarily disabled editing. */
export default function App() {
  const [range, setRange] = React.useState<[number | null, number | null]>([
    100, 500,
  ]);
  const [locked, setLocked] = React.useState(true);
  return (
    <Stack width={384} gap="lg">
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Bounded inventory range (0–1,000)
        </Typography.Text>
        <NumberRange
          aria-label="Inventory"
          value={range}
          onValueChange={setRange}
          min={0}
          max={1000}
          placeholder={["Min stock", "Max stock"]}
        />
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Approval threshold
        </Typography.Text>
        <NumberRange
          aria-label="Approval threshold"
          defaultValue={[10, 50]}
          disabled={locked}
        />
        <Button
          type="button"
          variant="outlined"
          onClick={() => setLocked((v) => !v)}
        >
          {locked ? "Allow threshold editing" : "Lock threshold editing"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Inventory: {range[0] ?? "empty"}–{range[1] ?? "empty"}. Threshold{" "}
        {locked ? "locked" : "editable"}.
      </Typography.Text>
    </Stack>
  );
}
