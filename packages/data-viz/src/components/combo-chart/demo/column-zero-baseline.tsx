import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { ComboChart } from "@plugmatica/data-viz";

const rows = [
  { month: "Jan", actual: 102, forecast: 105 },
  { month: "Feb", actual: 109, forecast: 105 },
  { month: "Mar", actual: 98, forecast: 105 },
  { month: "Apr", actual: 113, forecast: 105 },
];

export default function ComboColumnZeroBaselineDemo() {
  const [includeZero, setIncludeZero] = React.useState(true);
  return (
    <Stack gap="md" role="region" aria-label="ComboChart baseline comparison">
      <Checkbox
        label="Include zero in the volume axis (recommended for columns)"
        checked={includeZero}
        onCheckedChange={(checked) => setIncludeZero(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {includeZero
          ? "Column height represents volume measured from zero."
          : "Truncated axis is explicitly requested; small differences appear larger."}
      </Typography.Text>
      <ComboChart
        label="Actual volume versus forecast"
        description="A line/column combo inherits zero on the column axis by default; opt out only intentionally."
        data={rows}
        x={{ field: "month", label: "Month" }}
        y={{ label: "Cases", includeZero, format: { type: "integer" } }}
        series={[
          { field: "actual", label: "Actual", type: "column" },
          { field: "forecast", label: "Forecast", type: "line" },
        ]}
        height={280}
      />
    </Stack>
  );
}
