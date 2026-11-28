import { LineChart } from "@plugmatica/data-viz";
const data = [
  { week: "W1", service: 96.8 },
  { week: "W2", service: 97.4 },
  { week: "W3", service: 95.9 },
  { week: "W4", service: 98.2 },
  { week: "W5", service: 97.8 },
];
export default function FixedScaleLineChartDemo() {
  return (
    <LineChart
      label="Service level"
      description="Fixed percentage domain with an SLA reference line."
      data={data}
      x={{ field: "week", label: "Week" }}
      y={{
        label: "Service level",
        min: 94,
        max: 100,
        tickCount: 4,
        format: { type: "percent" },
      }}
      referenceLines={[{ value: 97, label: "SLA 97%", intent: "target" }]}
      series={[
        { field: "service", label: "Service", format: { type: "percent" } },
      ]}
    />
  );
}
