import { AreaChart } from "@plugmatica/data-viz";

const data = [
  { hour: "06:00", ambient: 82, chilled: 70, frozen: 56 },
  { hour: "08:00", ambient: 96, chilled: 78, frozen: 63 },
  { hour: "10:00", ambient: 88, chilled: 91, frozen: 69 },
  { hour: "12:00", ambient: 108, chilled: 86, frozen: 75 },
  { hour: "14:00", ambient: 101, chilled: 95, frozen: 81 },
  { hour: "16:00", ambient: 116, chilled: 89, frozen: 77 },
  { hour: "18:00", ambient: 104, chilled: 82, frozen: 72 },
];

export default function LayeredSeriesAreaChartDemo() {
  return (
    <AreaChart
      label="Concurrent warehouse flows"
      description="Three overlapping series stress-test boundary visibility without implying an additive stack."
      data={data}
      x={{ field: "hour", label: "Hour" }}
      y={{
        label: "Pallets per hour",
        includeZero: false,
        format: { type: "integer" },
      }}
      legend={{ position: "bottom" }}
      series={[
        { field: "ambient", label: "Ambient" },
        { field: "chilled", label: "Chilled" },
        { field: "frozen", label: "Frozen" },
      ]}
    />
  );
}
