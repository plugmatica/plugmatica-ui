import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { ComboChart } from "@plugmatica/data-viz";

const data = [
  { week: "W1", chilled: 46, frozen: 32, service: 96 },
  { week: "W2", chilled: 52, frozen: 35, service: 97 },
  { week: "W3", chilled: 49, frozen: 39, service: 95 },
  { week: "W4", chilled: 58, frozen: 41, service: 98 },
];

export default function StackedColumnsComboChartDemo() {
  const [stacked, setStacked] = React.useState(true);
  return (
    <Stack gap="md" role="region" aria-label="Combo columns arrangement">
      <Checkbox
        label="Stack additive temperature-controlled loads"
        checked={stacked}
        onCheckedChange={(checked) => setStacked(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {stacked ? "Stacked load totals" : "Grouped individual loads"}; service
        stays on its own axis.
      </Typography.Text>
      <ComboChart
        label="Volume mix and service"
        description="The service line keeps its independent scale while two column series switch between grouped and stacked."
        data={data}
        columnMode={stacked ? "stacked" : "grouped"}
        x={{ field: "week", label: "Week" }}
        y={{ label: "Loads", min: 0 }}
        secondaryY={{
          label: "Service",
          min: 90,
          max: 100,
          format: { type: "percent" },
        }}
        legend={{ position: "bottom" }}
        series={[
          { field: "chilled", label: "Chilled", type: "column" },
          { field: "frozen", label: "Frozen", type: "column" },
          {
            field: "service",
            label: "Service",
            type: "line",
            axis: "secondary",
            format: { type: "percent" },
          },
        ]}
      />
    </Stack>
  );
}
