import { BarChart } from "@plugmatica/data-viz";
const data = [
  { lane: "North Hub → Central Hub", planned: 28, actual: 31 },
  { lane: "Central Hub → North Hub", planned: 24, actual: 22 },
  { lane: "North Hub → South Hub", planned: 18, actual: 20 },
];
export default function GroupedBarChartDemo() {
  return (
    <BarChart
      label="Lane movements"
      description="Grouped horizontal bars compare two values per route."
      data={data}
      x={{ field: "lane", label: "Lane" }}
      y={{ label: "Movements", min: 0 }}
      legend={{ position: "bottom" }}
      series={[
        { field: "planned", label: "Planned" },
        { field: "actual", label: "Actual" },
      ]}
    />
  );
}
