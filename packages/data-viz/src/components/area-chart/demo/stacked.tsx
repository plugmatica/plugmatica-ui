import * as React from "react";
import { AreaChart } from "@plugmatica/data-viz";
const data = [
  { month: "Jan", chilled: 42, frozen: 31, ambient: 18 },
  { month: "Feb", chilled: 47, frozen: 34, ambient: 20 },
  { month: "Mar", chilled: 51, frozen: 36, ambient: 23 },
  { month: "Apr", chilled: 49, frozen: 39, ambient: 25 },
];
export default function StackedAreaChartDemo() {
  const [stacked, setStacked] = React.useState(true);
  return (
    <section aria-label="Storage mix chart configuration">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={stacked}
          onChange={(event) => setStacked(event.currentTarget.checked)}
        />
        Stack additive storage categories
      </label>
      <p role="status">{stacked ? "Cumulative totals" : "Overlapping, individually scaled series"}</p>
      <AreaChart
      label="Storage mix over time"
      description="Cumulative stacked area across storage regimes."
      data={data}
      stacked={stacked}
      x={{ field: "month", label: "Month" }}
      y={{ label: "Thousands of cases", min: 0 }}
      legend={{ position: "bottom" }}
      series={[
        { field: "chilled", label: "Chilled" },
        { field: "frozen", label: "Frozen" },
        { field: "ambient", label: "Ambient" },
      ]}
      />
    </section>
  );
}
