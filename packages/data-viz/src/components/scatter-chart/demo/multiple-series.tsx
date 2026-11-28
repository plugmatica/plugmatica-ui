import { ScatterChart } from "@plugmatica/data-viz";
const data = [
  { stops: 3, planned: 48, actual: 52 },
  { stops: 5, planned: 70, actual: 74 },
  { stops: 7, planned: 92, actual: 101 },
  { stops: 9, planned: 118, actual: 126 },
];
export default function MultipleSeriesScatterChartDemo() {
  return (
    <ScatterChart
      label="Route complexity"
      description="Two Y series share one numeric X dimension."
      data={data}
      x={{
        field: "stops",
        scale: "number",
        label: "Stops",
        min: 0,
        format: { type: "integer" },
      }}
      y={{
        label: "Minutes",
        min: 0,
        format: { type: "duration", unit: "minute" },
      }}
      legend={{ position: "bottom" }}
      series={[
        { field: "planned", label: "Planned" },
        { field: "actual", label: "Actual" },
      ]}
    />
  );
}
