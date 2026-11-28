import { BarChart } from "@plugmatica/data-viz";
const data = [
  { dock: "Dock 1", dwell: 42 },
  { dock: "Dock 2", dwell: 58 },
  { dock: "Dock 3", dwell: 35 },
  { dock: "Dock 4", dwell: 71 },
];
export default function FixedScaleBarChartDemo() {
  return (
    <BarChart
      label="Average dock dwell"
      description="Explicit value scale and warning threshold."
      data={data}
      x={{ field: "dock", label: "Dock" }}
      y={{
        label: "Minutes",
        min: 0,
        max: 90,
        tickCount: 6,
        format: { type: "duration", unit: "minute" },
      }}
      referenceLines={[
        { value: 60, label: "60 min warning", intent: "warning" },
      ]}
      series={[
        {
          field: "dwell",
          label: "Dwell",
          format: { type: "duration", unit: "minute" },
        },
      ]}
    />
  );
}
