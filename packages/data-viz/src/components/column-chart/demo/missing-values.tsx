import * as React from "react";
import { ColumnChart } from "@plugmatica/data-viz";

const observed = [
  { week: "W1", deliveries: 14 },
  { week: "W2", deliveries: 0 },
  { week: "W3", deliveries: null as number | null },
  { week: "W4", deliveries: 17 },
];

export default function MissingColumnValuesDemo() {
  const [assumeZero, setAssumeZero] = React.useState(false);
  const data = observed.map((row) => ({
    ...row,
    deliveries: row.deliveries === null && assumeZero ? 0 : row.deliveries,
  }));
  return (
    <section aria-label="Column chart with incomplete observations">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={assumeZero}
          onChange={(event) => setAssumeZero(event.currentTarget.checked)}
        />
        Simulate treating missing W3 as zero
      </label>
      <p role="status">
        W2 is an observed zero. W3 is {assumeZero ? "a simulated zero" : "unobserved (null)"}.
      </p>
      <ColumnChart
        label="Weekly delivery counts"
        description="The true missing observation is null, not a numeric zero; the toggle illustrates the distinction."
        data={data}
        x={{ field: "week", label: "Week" }}
        y={{ label: "Deliveries", min: 0, format: { type: "integer" } }}
        series={[{ field: "deliveries", label: "Deliveries" }]}
        height={250}
      />
    </section>
  );
}
