import { LineChart } from "@plugmatica/data-viz";

const data = [
  { month: "Jan", customers: 820 },
  { month: "Feb", customers: 910 },
  { month: "Mar", customers: 980 },
  { month: "Apr", customers: 1080 },
  { month: "May", customers: 1160 },
];

export default function BasicLineChartDemo() {
  return (
    <LineChart
      label="Customer growth"
      description="Illustrative active customer count by month."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{
        label: "Active customers",
        includeZero: false,
        format: { type: "integer" },
      }}
      series={[
        { field: "customers", label: "Customers", format: { type: "integer" } },
      ]}
    />
  );
}
