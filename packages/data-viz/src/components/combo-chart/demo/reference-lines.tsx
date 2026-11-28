import { ComboChart } from "@plugmatica/data-viz";
const data = [
  { day: "Mon", loads: 82, service: 96 },
  { day: "Tue", loads: 91, service: 97.5 },
  { day: "Wed", loads: 88, service: 95 },
  { day: "Thu", loads: 104, service: 98 },
];
export default function ReferenceLinesComboChartDemo() {
  return (
    <ComboChart
      label="Daily operating envelope"
      description="Reference lines can target either value axis."
      data={data}
      x={{ field: "day", label: "Day" }}
      y={{ label: "Loads", min: 0 }}
      secondaryY={{
        label: "Service",
        min: 90,
        max: 100,
        format: { type: "percent" },
      }}
      referenceLines={[
        { value: 100, label: "Volume target", intent: "target" },
        { value: 97, label: "SLA", intent: "success", axis: "secondary" },
      ]}
      series={[
        { field: "loads", label: "Loads", type: "column" },
        {
          field: "service",
          label: "Service",
          type: "line",
          axis: "secondary",
          format: { type: "percent" },
        },
      ]}
    />
  );
}
