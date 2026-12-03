import * as React from "react";
import { Stat } from "@plugmatica/data-viz";
import { Button, Slider, Stack, Typography } from "@plugmatica/ui-kit";

export default function StatProgressPrecisionDemo() {
  const [value, setValue] = React.useState(0.4);
  return (
    <Stack
      gap="md"
      role="region"
      aria-label="Bounded metric progress precision"
    >
      <Stack gap="xs">
        <Typography.Text size="sm" weight="medium">
          Completion (0 to 100)
        </Typography.Text>
        <Slider
          aria-label="Completion (0 to 100)"
          min={0}
          max={100}
          step={0.1}
          value={[value]}
          onValueChange={([next]) => setValue(next ?? 0)}
        />
      </Stack>
      <Stack direction="row" wrap gap="sm">
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setValue(0.4)}
        >
          0.4% (started)
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setValue(99.8)}
        >
          99.8% (not complete)
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setValue(100)}
        >
          100% (complete)
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Actual progress: {value.toFixed(1)}%. The displayed label must not round
        a partial value to 0% or 100%.
      </Typography.Text>
      <Stat
        label="Processing complete"
        value={value}
        format={{ type: "percent", maximumFractionDigits: 1 }}
        variant="panel"
        progress={{ value, label: "Completed work", max: 100, tone: "info" }}
      />
    </Stack>
  );
}
