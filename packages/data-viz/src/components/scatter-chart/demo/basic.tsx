import { ScatterChart } from "@plugmatica/data-viz";
const data = [
  { dwellMinutes: 22, pallets: 8 },
  { dwellMinutes: 31, pallets: 14 },
  { dwellMinutes: 28, pallets: 11 },
  { dwellMinutes: 43, pallets: 19 },
  { dwellMinutes: 37, pallets: 16 },
];
export default function BasicScatterChartDemo() {
  return (
    <ScatterChart
      label="Dwell time and load size"
      description="Relationship between vehicle dwell time and pallet count."
      data={data}
      x={{
        field: "dwellMinutes",
        scale: "number",
        label: "Dwell minutes",
        format: { type: "duration", unit: "minute" },
      }}
      y={{ label: "Pallets", includeZero: false, format: { type: "integer" } }}
      series={[
        { field: "pallets", label: "Pallets", format: { type: "integer" } },
      ]}
    />
  );
}
