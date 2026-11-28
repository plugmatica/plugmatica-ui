import { DonutChart } from "@plugmatica/data-viz";
const data = [
  { status: "On time", loads: 78 },
  { status: "At risk", loads: 14 },
  { status: "Late", loads: 8 },
];
export default function BasicDonutChartDemo() {
  return (
    <DonutChart
      label="Delivery status"
      description="Donut composition with stable hover geometry."
      data={data}
      categoryField="status"
      valueField="loads"
      valueFormat={{ type: "integer" }}
      legend={{ position: "right", values: "value" }}
    />
  );
}
