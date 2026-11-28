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
    <section aria-label="Column arrangement controls">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={stacked}
          onChange={(event) => setStacked(event.currentTarget.checked)}
        />
        Stack inbound and outbound loads
      </label>
      <p role="status">
        {stacked ? "Additive totals per site" : "Side-by-side volumes per site"}
      </p>
      <ColumnChart
        label="Loads by site"
        description="Compare independent side-by-side volumes with additive totals using the same source data."
        data={data}
        mode={stacked ? "stacked" : "grouped"}
        x={{ field: "site", label: "Site" }}
        y={{ label: "Loads", min: 0, format: { type: "integer" } }}
        legend={{ position: "bottom" }}
        series={[{ field: "inbound", label: "Inbound" }, { field: "outbound", label: "Outbound" }]}
      />
    </section>
  );
}
