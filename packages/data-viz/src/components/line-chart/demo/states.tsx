import type { ReactNode } from "react";
import { LineChart } from "@plugmatica/data-viz";

type Row = { month: string; value: number };
const data: Row[] = [{ month: "Jan", value: 12 }];
const emptyData: Row[] = [];
const common = {
  label: "State example",
  description: "Predictable non-data chart state.",
  x: { field: "month" as const },
  series: [{ field: "value" as const, label: "Value" }],
  height: 132,
};

function StateCell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          marginBottom: 6,
          color: "hsl(var(--pm-muted-foreground, 215 16% 47%))",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

export default function ChartStatesLineChartDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16,
      }}
    >
      <StateCell title="Loading">
        <LineChart
          {...common}
          data={data}
          loading
          loadingMessage="Refreshing operational data…"
        />
      </StateCell>
      <StateCell title="Empty">
        <LineChart
          {...common}
          data={emptyData}
          emptyMessage="No history is available for this period."
        />
      </StateCell>
      <StateCell title="Error">
        <LineChart
          {...common}
          data={data}
          errorMessage="The reporting service could not return this series."
        />
      </StateCell>
    </div>
  );
}
