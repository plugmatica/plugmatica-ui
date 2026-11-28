import * as React from "react";
import { BarChart } from "@plugmatica/data-viz";

const customers = [
  { customer: "North Coast Foods", cases: 18400 },
  { customer: "Fresh Retail Group", cases: 15620 },
  { customer: "City Hospitality Supply", cases: 12840 },
  { customer: "Regional Wholesale", cases: 10120 },
];

export default function BasicBarChartDemo() {
  const [highestFirst, setHighestFirst] = React.useState(true);
  const ordered = [...customers].sort((a, b) =>
    highestFirst ? b.cases - a.cases : a.cases - b.cases,
  );
  return (
    <section aria-label="Horizontal ranking order">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={highestFirst}
          onChange={(event) => setHighestFirst(event.currentTarget.checked)}
        />
        Highest volume first
      </label>
      <p role="status">
        {highestFirst ? "First bar: North Coast Foods" : "First bar: Regional Wholesale"}
      </p>
      <BarChart
        label="Cases by customer"
        description="The first data row appears at the top of the horizontal chart; toggle source ranking order."
        data={ordered}
        x={{ field: "customer", label: "Customer" }}
        y={{ label: "Cases", min: 0, format: { type: "integer", notation: "compact" } }}
        series={[{ field: "cases", label: "Cases", format: { type: "integer" } }]}
      />
    </section>
  );
}
