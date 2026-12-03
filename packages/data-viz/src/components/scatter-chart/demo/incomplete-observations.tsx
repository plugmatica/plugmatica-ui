import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { ScatterChart } from "@plugmatica/data-viz";

// The public data contract supports nullable numeric measurements. Invalid
// X/Y pairs are not drawable dots; a genuine 0 Y remains a real observation.
type Row = { elapsed: number | null; throughput: number | null };
const rows: Row[] = [
  { elapsed: 1, throughput: 12 },
  { elapsed: 2, throughput: null },
  { elapsed: 3, throughput: 0 },
  { elapsed: null, throughput: 15 },
  { elapsed: 5, throughput: 22 },
  { elapsed: 7, throughput: 19 },
];

export default function IncompleteScatterChartDemo() {
  const [showIncomplete, setShowIncomplete] = React.useState(true);
  const data = showIncomplete
    ? rows
    : rows.filter((row) => row.elapsed !== null && row.throughput !== null);
  return (
    <Stack
      gap="md"
      role="region"
      aria-label="Scatter plot with incomplete observations"
    >
      <Checkbox
        label="Keep incomplete source rows"
        checked={showIncomplete}
        onCheckedChange={(checked) => setShowIncomplete(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {data.length} source rows; four finite coordinate pairs are plotted,
        including the real zero reading. Missing values never become phantom
        dots.
      </Typography.Text>
      <ScatterChart
        label="Throughput by elapsed minute"
        description="Only complete finite X/Y pairs become points; one observed zero remains plotted."
        data={data}
        x={{
          field: "elapsed",
          scale: "number",
          label: "Elapsed minutes",
          min: 0,
        }}
        y={{
          label: "Throughput",
          includeZero: true,
          format: { type: "integer" },
        }}
        series={[{ field: "throughput", label: "Throughput" }]}
        height={250}
      />
    </Stack>
  );
}
