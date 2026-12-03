import * as React from "react";
import * as visualizations from "@plugmatica/data-viz";
import {
  AreaChart,
  BarChart,
  ColumnChart,
  ComboChart,
  DonutChart,
  LineChart,
  PieChart,
  ScatterChart,
} from "@plugmatica/data-viz";
import { Button } from "@plugmatica/ui-kit";
import { data, timeData } from "./data";

// This is deliberately checked against the installed runtime exports. A new
// public visualisation requires an updated consumption example; this is not a
// claim that canvas paint or layout has been verified by the native tests.
const covered = [
  "Stat",
  "Sparkline",
  "LineChart",
  "AreaChart",
  "ColumnChart",
  "BarChart",
  "PieChart",
  "DonutChart",
  "ScatterChart",
  "ComboChart",
].sort();
const actual = Object.keys(visualizations)
  .filter((name) => /^[A-Z]/.test(name))
  .sort();
if (JSON.stringify(covered) !== JSON.stringify(actual))
  throw new Error(
    `Update standalone visualisation coverage: ${actual.join(", ")}`,
  );

export default function Charts() {
  const [offset, setOffset] = React.useState(0);
  const [state, setState] = React.useState<
    "data" | "loading" | "empty" | "error"
  >("data");
  const rows =
    state === "empty"
      ? []
      : data.map((row) => ({ ...row, value: row.value + offset }));
  const states = {
    loading: state === "loading",
    loadingMessage: "Chart is loading",
    emptyMessage: "No chart data",
    errorMessage: state === "error" ? "Chart source failed" : undefined,
  };
  const cartesian = {
    data: rows,
    description: "Monthly standalone observations",
    x: { field: "month" as const },
    series: [{ field: "value" as const, label: "Values" }],
    height: 220,
    ...states,
  };
  const composition = {
    data: rows,
    description: "Standalone composition",
    categoryField: "month" as const,
    valueField: "value" as const,
    height: 220,
    ...states,
  };
  return (
    <section aria-label="All chart families">
      <Button onClick={() => setOffset((value) => value + 1)}>
        Update chart data
      </Button>
      {(["data", "loading", "empty", "error"] as const).map((value) => (
        <Button key={value} onClick={() => setState(value)}>
          Chart state {value}
        </Button>
      ))}
      <output data-testid="chart-update">{offset}</output>
      <output data-testid="visualization-count">{actual.length}</output>
      <div className="chart-grid">
        <section data-chart-family="LineChart">
          <LineChart
            {...states}
            data={
              state === "empty"
                ? []
                : timeData.map((row) => ({ ...row, value: row.value + offset }))
            }
            x={{
              field: "date",
              scale: "time",
              dateDisplay: "date-short",
              timeTicks: "data",
            }}
            series={[
              {
                field: "value",
                label: "Revenue",
                format: {
                  type: "currency",
                  currency: "EUR",
                  maximumFractionDigits: 2,
                },
              },
            ]}
            height={220}
            label="Line observations"
            description="Daily revenue for 8 to 10 June 2026"
          />
        </section>
        <section data-chart-family="AreaChart">
          <AreaChart {...cartesian} label="Area observations" />
        </section>
        <section data-chart-family="ColumnChart">
          <ColumnChart {...cartesian} label="Column observations" />
        </section>
        <section data-chart-family="BarChart">
          <BarChart {...cartesian} label="Bar observations" />
        </section>
        <section data-chart-family="PieChart">
          <PieChart {...composition} label="Pie observations" />
        </section>
        <section data-chart-family="DonutChart">
          <DonutChart {...composition} label="Donut observations" />
        </section>
        <section data-chart-family="ScatterChart">
          <ScatterChart
            {...cartesian}
            label="Scatter observations"
            x={{ field: "x", scale: "number" }}
          />
        </section>
        <section data-chart-family="ComboChart">
          <ComboChart
            {...cartesian}
            label="Combo observations"
            series={[
              { field: "value", label: "Values", type: "column" },
              { field: "x", label: "Trend", type: "line" },
            ]}
          />
        </section>
      </div>
    </section>
  );
}
