import { PieChart } from "@plugmatica/data-viz";
const data = [
  { channel: "EDI", orders: 58 },
  { channel: "Portal", orders: 27 },
  { channel: "API", orders: 15 },
];
export default function BasicPieChartDemo() {
  return (
    <PieChart
      label="Order channel mix"
      description="Part-to-whole view for a small number of categories."
      data={data}
      categoryField="channel"
      valueField="orders"
      valueFormat={{ type: "integer" }}
    />
  );
}
