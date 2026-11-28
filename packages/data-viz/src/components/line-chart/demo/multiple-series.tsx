import { LineChart } from "@plugmatica/data-viz";
const data = [
  { month: "Jan", actual: 86, forecast: 82 },
  { month: "Feb", actual: 91, forecast: 88 },
  { month: "Mar", actual: 95, forecast: 93 },
  { month: "Apr", actual: 101, forecast: 98 },
  { month: "May", actual: 106, forecast: 104 },
];
export default function MultipleSeriesLineChartDemo() {
  return (
    <LineChart
      label="Actual and forecast"
      description="Two comparable monthly series."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{ label: "Loads", includeZero: false, tickCount: 5 }}
      legend={{ position: "bottom" }}
      series={[
        { field: "actual", label: "Actual", format: { type: "integer" } },
        { field: "forecast", label: "Forecast", format: { type: "integer" } },
      ]}
    />
  );
}
