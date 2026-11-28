import { ComboChart } from "@plugmatica/data-viz";
const data = [
  { at: "2026-06-01", orders: 1180, average: 34 },
  { at: "2026-06-08", orders: 1290, average: 31 },
  { at: "2026-06-15", orders: 1360, average: 29 },
  { at: "2026-06-22", orders: 1315, average: 30 },
];
export default function TimeAxisComboChartDemo() {
  return (
    <ComboChart
      label="Orders and processing time"
      description="Temporal X axis with adaptive date labels and independent quantitative units."
      data={data}
      x={{
        field: "at",
        scale: "time",
        label: "Week",
      }}
      y={{
        label: "Orders",
        min: 0,
        format: { type: "integer", notation: "compact" },
      }}
      secondaryY={{
        label: "Average processing",
        min: 20,
        max: 40,
        format: { type: "duration", unit: "minute" },
      }}
      series={[
        {
          field: "orders",
          label: "Orders",
          type: "column",
          format: { type: "integer" },
        },
        {
          field: "average",
          label: "Processing",
          type: "line",
          axis: "secondary",
          format: { type: "duration", unit: "minute" },
        },
      ]}
    />
  );
}
