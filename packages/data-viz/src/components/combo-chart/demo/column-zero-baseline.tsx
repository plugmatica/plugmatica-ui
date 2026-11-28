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
    <section aria-label="ComboChart baseline comparison">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={includeZero}
          onChange={(event) => setIncludeZero(event.currentTarget.checked)}
        />
        Include zero in the volume axis (recommended for columns)
      </label>
      <p role="status">
        {includeZero
          ? "Column height represents volume measured from zero."
          : "Truncated axis is explicitly requested; small differences appear larger."}
      </p>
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
    </section>
  );
}
