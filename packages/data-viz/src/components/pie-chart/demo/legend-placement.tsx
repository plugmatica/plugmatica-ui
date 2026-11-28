import { PieChart } from "@plugmatica/data-viz";
const data = [
  { category: "Chilled", volume: 46 },
  { category: "Frozen", volume: 31 },
  { category: "Ambient", volume: 23 },
];
export default function LegendPlacementPieChartDemo() {
  return (
    <PieChart
      label="Storage regime"
      description="The external side legend shows each category’s percentage without repeating labels on the slices."
      data={data}
      categoryField="category"
      valueField="volume"
      labels="none"
      legend={{ position: "right", values: "percent", interactive: false }}
    />
  );
}
