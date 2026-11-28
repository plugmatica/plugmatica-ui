import { AreaChart } from "@plugmatica/data-viz";
const data = [
  { month: "Jan", occupied: 72 },
  { month: "Feb", occupied: 79 },
  { month: "Mar", occupied: 84 },
  { month: "Apr", occupied: 88 },
  { month: "May", occupied: 81 },
];
export default function PercentageAreaChartDemo() {
  return (
    <AreaChart
      label="Warehouse occupancy"
      description="Percentage series constrained to a meaningful operational scale."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{
        label: "Occupied",
        min: 60,
        max: 100,
        format: { type: "percent" },
        tickCount: 5,
      }}
      referenceLines={[
        { value: 90, label: "Capacity warning", intent: "warning" },
      ]}
      series={[
        { field: "occupied", label: "Occupied", format: { type: "percent" } },
      ]}
    />
  );
}
