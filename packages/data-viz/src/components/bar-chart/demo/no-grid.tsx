import { BarChart } from "@plugmatica/data-viz";
const data = [
  { priority: "Critical", tickets: 12 },
  { priority: "High", tickets: 27 },
  { priority: "Normal", tickets: 64 },
  { priority: "Low", tickets: 18 },
];
export default function NoGridBarChartDemo() {
  return (
    <BarChart
      label="Support tickets"
      description="Grid lines can be suppressed when labels provide sufficient structure."
      data={data}
      gridLines="none"
      x={{ field: "priority", label: "Priority" }}
      y={{ label: "Tickets", min: 0 }}
      legend={false}
      series={[
        { field: "tickets", label: "Tickets", format: { type: "integer" } },
      ]}
    />
  );
}
