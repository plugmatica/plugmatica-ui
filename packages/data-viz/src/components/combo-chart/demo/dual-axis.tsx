import { ComboChart } from "@plugmatica/data-viz";
const data = [
  { month: "Jan", volume: 18400, onTime: 94.2 },
  { month: "Feb", volume: 20100, onTime: 96.1 },
  { month: "Mar", volume: 22600, onTime: 97.4 },
  { month: "Apr", volume: 21300, onTime: 95.8 },
];
export default function DualAxisComboChartDemo() {
  return (
    <ComboChart
      label="Volume and service"
      description="Volume columns use the primary axis while service percentage uses a secondary axis."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{
        label: "Cases",
        min: 0,
        format: { type: "integer", notation: "compact" },
      }}
      secondaryY={{
        label: "On-time",
        min: 90,
        max: 100,
        format: { type: "percent" },
      }}
      series={[
        {
          field: "volume",
          label: "Cases",
          type: "column",
          format: { type: "integer", notation: "compact" },
        },
        {
          field: "onTime",
          label: "On-time",
          type: "line",
          axis: "secondary",
          format: { type: "percent" },
        },
      ]}
    />
  );
}
