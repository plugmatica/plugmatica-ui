import { ScatterChart } from "@plugmatica/data-viz";
const data = [
  { minutes: 12, cost: 84 },
  { minutes: 18, cost: 126 },
  { minutes: 24, cost: 171 },
  { minutes: 31, cost: 220 },
  { minutes: 38, cost: 264 },
];
export default function FormattedScatterChartDemo() {
  return (
    <ScatterChart
      label="Handling time and cost"
      description="Independent semantic formats on numeric X and Y axes."
      data={data}
      x={{
        field: "minutes",
        scale: "number",
        label: "Handling time",
        format: { type: "duration", unit: "minute" },
        min: 0,
      }}
      y={{
        label: "Cost",
        min: 0,
        format: { type: "currency", currency: "GBP" },
      }}
      series={[
        {
          field: "cost",
          label: "Cost",
          format: { type: "currency", currency: "GBP" },
        },
      ]}
    />
  );
}
