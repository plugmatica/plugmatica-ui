import { LineChart } from "@plugmatica/data-viz";

const data = [
  { week: "W1", service: 96.4 },
  { week: "W2", service: 97.2 },
  { week: "W3", service: 98.1 },
  { week: "W4", service: 97.6 },
  { week: "W5", service: 99.0 },
  { week: "W6", service: 98.4 },
];

export default function ReferenceBandLineChartDemo() {
  return (
    <LineChart
      label="Service target band"
      description="A semantic reference band highlights the acceptable operating range without overpowering the series."
      data={data}
      x={{ field: "week", label: "Week" }}
      y={{
        label: "On-time",
        min: 94,
        max: 100,
        tickCount: 4,
        format: { type: "percent" },
      }}
      referenceBands={[
        { from: 97, to: 100, label: "Target range", intent: "success" },
      ]}
      referenceLines={[{ value: 97, label: "SLA", intent: "success" }]}
      series={[
        {
          field: "service",
          label: "On-time",
          format: { type: "percent" },
        },
      ]}
    />
  );
}
