import { DonutChart } from "@plugmatica/data-viz";
const data = [
  { state: "Used", capacity: 82 },
  { state: "Available", capacity: 18 },
];
export default function PercentLabelsDonutChartDemo() {
  return (
    <DonutChart
      label="Cold-store capacity"
      description="Percent labels can replace category labels when the legend already names slices."
      data={data}
      categoryField="state"
      valueField="capacity"
      labels="percent"
      valueFormat={{ type: "percent" }}
      legend={{ position: "bottom" }}
    />
  );
}
