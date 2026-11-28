import { ColumnChart } from "@plugmatica/data-viz";
const data = [
  { site: "North Hub", chilled: 24, frozen: 17, ambient: 9 },
  { site: "Central Hub", chilled: 18, frozen: 13, ambient: 11 },
  { site: "South Hub", chilled: 12, frozen: 8, ambient: 6 },
];
export default function StackedColumnChartDemo() {
  return (
    <ColumnChart
      label="Volume composition by site"
      description="Series stacked into one total per site."
      data={data}
      mode="stacked"
      x={{ field: "site", label: "Site" }}
      y={{ label: "Loads", min: 0 }}
      legend={{ position: "bottom" }}
      series={[
        { field: "chilled", label: "Chilled" },
        { field: "frozen", label: "Frozen" },
        { field: "ambient", label: "Ambient" },
      ]}
    />
  );
}
