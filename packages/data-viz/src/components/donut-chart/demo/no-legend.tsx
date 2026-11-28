import { DonutChart } from "@plugmatica/data-viz";
const data = [
  { type: "Automated", orders: 68 },
  { type: "Manual", orders: 32 },
];
export default function NoLegendDonutChartDemo() {
  return (
    <DonutChart
      label="Order automation"
      description="Direct category-and-percent labels can remove the need for a legend."
      data={data}
      categoryField="type"
      valueField="orders"
      labels="category-and-percent"
      legend={false}
    />
  );
}
