import { PieChart } from "@plugmatica/data-viz";
const data = [
  { status: "Complete", count: 72 },
  { status: "In progress", count: 18 },
  { status: "Blocked", count: 10 },
];
export default function PercentLabelsPieChartDemo() {
  return (
    <PieChart
      label="Workflow status"
      description="Category and percentage labels with the legend moved to the top."
      data={data}
      categoryField="status"
      valueField="count"
      labels="category-and-percent"
      legend={{ position: "top" }}
    />
  );
}
