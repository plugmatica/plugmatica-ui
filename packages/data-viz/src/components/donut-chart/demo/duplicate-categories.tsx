import * as React from "react";
import { DonutChart } from "@plugmatica/data-viz";

const observations = [
  { status: "Healthy", count: 5, tone: "success" },
  { status: "Degraded", count: 2, tone: "warning" },
  { status: "Healthy", count: 4, tone: "success" },
  { status: "Not reported", count: 0, tone: "neutral" },
];

/** Local-only data aggregation example: no server mutations are made. */
export default function DuplicateCategoriesDonutDemo() {
  const [includeDisabled, setIncludeDisabled] = React.useState(false);
  const data = includeDisabled
    ? [...observations, { status: "Disabled", count: 2, tone: "neutral" }]
    : observations;
  const total = data.reduce((sum, row) => sum + Math.max(0, row.count), 0);

  return (
    <section aria-label="Repeated category observations">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={includeDisabled}
          onChange={(event) => setIncludeDisabled(event.currentTarget.checked)}
        />
        Include disabled plugins
      </label>
      <p role="status">
        {includeDisabled ? "Three visible categories" : "Two visible categories"};
        Healthy combines 5 + 4; zero-count categories are omitted.
      </p>
      <DonutChart
        label="Plugin health by category"
        description="Repeated Healthy observations are one slice and one counted legend item. Zero-count categories do not appear."
        data={data}
        categoryField="status"
        valueField="count"
        toneField="tone"
        legend={{ position: "right", values: "value" }}
        valueFormat={{ type: "integer" }}
        center={{ value: total, label: "Reported plugins", format: { type: "integer" } }}
        height={260}
      />
    </section>
  );
}
