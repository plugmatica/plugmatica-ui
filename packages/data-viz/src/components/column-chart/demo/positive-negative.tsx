import { ColumnChart } from "@plugmatica/data-viz";
const data = [
  { month: "Jan", variance: -8 },
  { month: "Feb", variance: 5 },
  { month: "Mar", variance: -3 },
  { month: "Apr", variance: 11 },
  { month: "May", variance: 4 },
];
export default function PositiveNegativeColumnChartDemo() {
  return (
    <ColumnChart
      label="Plan variance"
      description="Positive and negative values around a zero baseline."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{ label: "Variance", min: -15, max: 15, tickCount: 7 }}
      gridLines="both"
      referenceLines={[{ value: 0, label: "Plan", intent: "neutral" }]}
      series={[{ field: "variance", label: "Variance" }]}
    />
  );
}
