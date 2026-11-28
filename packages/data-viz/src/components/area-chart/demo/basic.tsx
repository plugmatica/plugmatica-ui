import { AreaChart } from "@plugmatica/data-viz";
const data = [
  { day: "Mon", pallets: 420 },
  { day: "Tue", pallets: 510 },
  { day: "Wed", pallets: 465 },
  { day: "Thu", pallets: 590 },
  { day: "Fri", pallets: 635 },
];
export default function BasicAreaChartDemo() {
  return (
    <AreaChart
      label="Warehouse throughput"
      description="Illustrative pallets handled during the working week."
      data={data}
      x={{ field: "day", label: "Day" }}
      y={{
        label: "Pallets",
        min: 350,
        tickCount: 5,
        format: { type: "integer" },
      }}
      series={[
        { field: "pallets", label: "Pallets", format: { type: "integer" } },
      ]}
    />
  );
}
