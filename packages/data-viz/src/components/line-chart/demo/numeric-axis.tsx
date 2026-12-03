import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { LineChart } from "@plugmatica/data-viz";

type Measurement = { elapsed: number | null; responseMs: number | null };
const points: Measurement[] = [
  { elapsed: 1, responseMs: 82 },
  { elapsed: 2.5, responseMs: null },
  { elapsed: 4, responseMs: 104 },
  { elapsed: null, responseMs: 200 },
  { elapsed: 7, responseMs: 91 },
];

export default function NumericAxisLineChartDemo() {
  const [includeZero, setIncludeZero] = React.useState(false);
  return (
    <Stack
      gap="md"
      role="region"
      aria-label="Continuous numeric time-independent scale"
    >
      <Checkbox
        label="Include zero on the response-time axis"
        checked={includeZero}
        onCheckedChange={(checked) => setIncludeZero(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Five source rows: one missing X coordinate is excluded and one missing Y
        reading remains a gap.{" "}
        {includeZero ? "Y starts at zero." : "Y is automatically scaled."}
      </Typography.Text>
      <LineChart
        label="Response latency by elapsed minute"
        description="Numerical X coordinates preserve uneven intervals; invalid X is discarded while a missing latency does not become zero."
        data={points}
        x={{
          field: "elapsed",
          scale: "number",
          label: "Minutes elapsed",
          min: 0,
        }}
        y={{
          label: "Latency (ms)",
          includeZero,
          format: { type: "duration", unit: "millisecond" },
        }}
        series={[{ field: "responseMs", label: "Response latency" }]}
        height={260}
      />
    </Stack>
  );
}
