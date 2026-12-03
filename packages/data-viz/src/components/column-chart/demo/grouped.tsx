import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { ColumnChart } from "@plugmatica/data-viz";

const data = [
  { site: "North Hub", inbound: 34, outbound: 41 },
  { site: "Central Hub", inbound: 28, outbound: 32 },
  { site: "South Hub", inbound: 18, outbound: 24 },
];

export default function GroupedColumnChartDemo() {
  const [stacked, setStacked] = React.useState(false);
  return (
    <Stack gap="md" role="region" aria-label="Column arrangement controls">
      <Checkbox
        label="Stack inbound and outbound loads"
        checked={stacked}
        onCheckedChange={(checked) => setStacked(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {stacked ? "Additive totals per site" : "Side-by-side volumes per site"}
      </Typography.Text>
      <ColumnChart
        label="Loads by site"
        description="Compare independent side-by-side volumes with additive totals using the same source data."
        data={data}
        mode={stacked ? "stacked" : "grouped"}
        x={{ field: "site", label: "Site" }}
        y={{ label: "Loads", min: 0, format: { type: "integer" } }}
        legend={{ position: "bottom" }}
        series={[
          { field: "inbound", label: "Inbound" },
          { field: "outbound", label: "Outbound" },
        ]}
      />
    </Stack>
  );
}
