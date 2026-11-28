import { ColumnChart } from "@plugmatica/data-viz";
const data = [
  { week: "W1", picks: 860 },
  { week: "W2", picks: 930 },
  { week: "W3", picks: 1015 },
  { week: "W4", picks: 970 },
];
export default function FixedScaleTargetColumnChartDemo() {
  return (
    <ColumnChart
      label="Picking productivity"
      description="Fixed Y domain and operational target."
      data={data}
      x={{ field: "week", label: "Week" }}
      y={{
        label: "Cases/hour",
        min: 0,
        max: 1200,
        tickCount: 6,
        format: { type: "integer" },
      }}
      referenceLines={[
        { value: 1000, label: "Target 1,000", intent: "target" },
      ]}
      series={[
        { field: "picks", label: "Cases/hour", format: { type: "integer" } },
      ]}
    />
  );
}
