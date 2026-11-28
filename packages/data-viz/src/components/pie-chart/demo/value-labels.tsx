import { PieChart } from "@plugmatica/data-viz";
const data = [
  { division: "Warehousing", revenue: 1240000 },
  { division: "Transport", revenue: 910000 },
  { division: "Value added", revenue: 420000 },
];
export default function ValueLabelsPieChartDemo() {
  return (
    <PieChart
      label="Revenue mix"
      description="Formatted values rendered directly on slices."
      data={data}
      categoryField="division"
      valueField="revenue"
      labels="value"
      valueFormat={{ type: "currency", currency: "GBP", notation: "compact" }}
    />
  );
}
