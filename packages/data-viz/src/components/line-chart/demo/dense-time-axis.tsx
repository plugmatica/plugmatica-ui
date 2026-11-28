import { LineChart } from "@plugmatica/data-viz";

const data = [
  { at: "2026-06-01", orders: 1180 },
  { at: "2026-06-02", orders: 1215 },
  { at: "2026-06-03", orders: 1194 },
  { at: "2026-06-04", orders: 1258 },
  { at: "2026-06-05", orders: 1281 },
  { at: "2026-06-06", orders: 1269 },
  { at: "2026-06-07", orders: 1322 },
  { at: "2026-06-08", orders: 1348 },
  { at: "2026-06-09", orders: 1317 },
  { at: "2026-06-10", orders: 1376 },
  { at: "2026-06-11", orders: 1408 },
  { at: "2026-06-12", orders: 1391 },
  { at: "2026-06-13", orders: 1434 },
  { at: "2026-06-14", orders: 1462 },
];

export default function DenseTimeAxisLineChartDemo() {
  return (
    <LineChart
      label="Daily order volume"
      description="A dense two-week time range verifies continuous tick selection, compact date formatting and overlap handling."
      data={data}
      x={{ field: "at", scale: "time", label: "Date" }}
      y={{
        label: "Orders",
        includeZero: false,
        format: { type: "integer", notation: "compact" },
      }}
      series={[
        { field: "orders", label: "Orders", format: { type: "integer" } },
      ]}
    />
  );
}
