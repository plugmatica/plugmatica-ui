import { ColumnChart } from "@plugmatica/data-viz";
const data = [
  { shift: "06:00", loads: 18 },
  { shift: "10:00", loads: 27 },
  { shift: "14:00", loads: 31 },
  { shift: "18:00", loads: 22 },
];
export default function BasicColumnChartDemo() {
  return (
    <ColumnChart
      label="Loads by dispatch wave"
      description="Illustrative outbound loads grouped by dispatch start time."
      data={data}
      x={{ field: "shift", label: "Wave" }}
      y={{ label: "Loads", min: 0, tickCount: 5, format: { type: "integer" } }}
      series={[{ field: "loads", label: "Loads", format: { type: "integer" } }]}
    />
  );
}
