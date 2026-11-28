import { LineChart } from "@plugmatica/data-viz";
const data = [
  { at: "2026-01-01T00:00:00Z", revenue: 182000 },
  { at: "2026-02-01T00:00:00Z", revenue: 196000 },
  { at: "2026-03-01T00:00:00Z", revenue: 211000 },
  { at: "2026-04-01T00:00:00Z", revenue: 205000 },
  { at: "2026-05-01T00:00:00Z", revenue: 229000 },
];
export default function TimeAxisLineChartDemo() {
  return (
    <LineChart
      label="Revenue over time"
      description="Localized temporal X axis with compact currency values."
      data={data}
      x={{
        field: "at",
        scale: "time",
        label: "Month",
        dateDisplay: "month-year",
        min: "2026-01-01",
        max: "2026-06-01",
      }}
      y={{
        label: "Revenue",
        format: { type: "currency", currency: "GBP", notation: "compact" },
        includeZero: false,
      }}
      series={[
        {
          field: "revenue",
          label: "Revenue",
          format: { type: "currency", currency: "GBP" },
        },
      ]}
    />
  );
}
