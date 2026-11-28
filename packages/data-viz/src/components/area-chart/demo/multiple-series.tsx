import { AreaChart } from "@plugmatica/data-viz";
const data = [
  { hour: "06:00", inbound: 120, outbound: 90 },
  { hour: "09:00", inbound: 210, outbound: 165 },
  { hour: "12:00", inbound: 180, outbound: 225 },
  { hour: "15:00", inbound: 240, outbound: 205 },
  { hour: "18:00", inbound: 150, outbound: 190 },
];
export default function MultipleSeriesAreaChartDemo() {
  return (
    <AreaChart
      label="Flow by direction"
      description="Comparable inbound and outbound throughput."
      data={data}
      x={{ field: "hour", label: "Hour" }}
      y={{ label: "Pallets", format: { type: "integer" } }}
      legend={{ position: "bottom" }}
      series={[
        { field: "inbound", label: "Inbound" },
        { field: "outbound", label: "Outbound" },
      ]}
    />
  );
}
