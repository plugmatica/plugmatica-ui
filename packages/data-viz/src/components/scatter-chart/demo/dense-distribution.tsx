import { ScatterChart } from "@plugmatica/data-viz";

const data = [
  { dwellMinutes: 18, pallets: 7 },
  { dwellMinutes: 21, pallets: 11 },
  { dwellMinutes: 23, pallets: 9 },
  { dwellMinutes: 25, pallets: 14 },
  { dwellMinutes: 27, pallets: 12 },
  { dwellMinutes: 29, pallets: 16 },
  { dwellMinutes: 31, pallets: 15 },
  { dwellMinutes: 33, pallets: 18 },
  { dwellMinutes: 35, pallets: 17 },
  { dwellMinutes: 37, pallets: 21 },
  { dwellMinutes: 39, pallets: 19 },
  { dwellMinutes: 41, pallets: 23 },
  { dwellMinutes: 44, pallets: 22 },
  { dwellMinutes: 47, pallets: 26 },
  { dwellMinutes: 50, pallets: 25 },
  { dwellMinutes: 53, pallets: 29 },
  { dwellMinutes: 56, pallets: 27 },
  { dwellMinutes: 59, pallets: 31 },
];

export default function DenseDistributionScatterChartDemo() {
  return (
    <ScatterChart
      label="Dense operational distribution"
      description="A denser sample verifies point legibility, grid contrast and hover focus without changing the public API."
      data={data}
      x={{
        field: "dwellMinutes",
        scale: "number",
        label: "Dwell time",
        min: 15,
        max: 60,
        format: { type: "duration", unit: "minute" },
      }}
      y={{
        label: "Pallets",
        min: 5,
        max: 35,
        includeZero: false,
        format: { type: "integer" },
      }}
      gridLines="both"
      series={[
        { field: "pallets", label: "Pallets", format: { type: "integer" } },
      ]}
    />
  );
}
