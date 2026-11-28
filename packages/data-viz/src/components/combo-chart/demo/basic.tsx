import { ComboChart } from "@plugmatica/data-viz";
const data = [
  { week: "W1", actual: 92, target: 100 },
  { week: "W2", actual: 104, target: 100 },
  { week: "W3", actual: 97, target: 100 },
  { week: "W4", actual: 109, target: 100 },
];
export default function BasicComboChartDemo() {
  return (
    <ComboChart
      label="Weekly dispatch performance"
      description="Column actuals and line target on one value axis."
      data={data}
      x={{ field: "week", label: "Week" }}
      y={{ label: "Loads", min: 0 }}
      series={[
        {
          field: "actual",
          label: "Actual",
          type: "column",
          format: { type: "integer" },
        },
        {
          field: "target",
          label: "Target",
          type: "line",
          format: { type: "integer" },
        },
      ]}
    />
  );
}
