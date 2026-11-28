import { ScatterChart } from "@plugmatica/data-viz";
const data = [
  { temperature: -18, energy: 72 },
  { temperature: -20, energy: 81 },
  { temperature: -16, energy: 66 },
  { temperature: -22, energy: 91 },
  { temperature: -19, energy: 77 },
];
export default function FixedBoundsScatterChartDemo() {
  return (
    <ScatterChart
      label="Temperature and energy"
      description="Both numeric axes use explicit analytical bounds."
      data={data}
      x={{
        field: "temperature",
        scale: "number",
        label: "Temperature °C",
        min: -25,
        max: -12,
      }}
      y={{
        label: "Energy kWh",
        min: 50,
        max: 100,
        tickCount: 6,
        includeZero: false,
      }}
      gridLines="both"
      series={[{ field: "energy", label: "Energy" }]}
    />
  );
}
