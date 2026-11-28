import { BarChart } from "@plugmatica/data-viz";
const data = [
  { team: "Day shift", complete: 82, remaining: 18 },
  { team: "Late shift", complete: 71, remaining: 29 },
  { team: "Night shift", complete: 64, remaining: 36 },
];
export default function StackedBarChartDemo() {
  return (
    <BarChart
      label="Wave completion"
      description="A 100% stacked horizontal comparison."
      data={data}
      mode="stacked"
      x={{ field: "team", label: "Shift" }}
      y={{ label: "Share", min: 0, max: 100, format: { type: "percent" } }}
      legend={{ position: "bottom" }}
      series={[
        { field: "complete", label: "Complete", format: { type: "percent" } },
        { field: "remaining", label: "Remaining", format: { type: "percent" } },
      ]}
    />
  );
}
