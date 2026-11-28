import { DonutChart } from "@plugmatica/data-viz";
const data = [
  { cost: "Labour", amount: 184000 },
  { cost: "Fuel", amount: 126000 },
  { cost: "Energy", amount: 92000 },
  { cost: "Other", amount: 48000 },
];
export default function CurrencyDonutChartDemo() {
  return (
    <DonutChart
      label="Operating cost mix"
      description="Currency-formatted values in composition tooltips and labels."
      data={data}
      categoryField="cost"
      valueField="amount"
      labels="value"
      valueFormat={{ type: "currency", currency: "GBP", notation: "compact" }}
    />
  );
}
