import { DonutChart } from "@plugmatica/data-viz";

const data = [
  { status: "Healthy", count: 9, tone: "success" },
  { status: "Degraded", count: 2, tone: "warning" },
  { status: "Unhealthy", count: 1, tone: "danger" },
  { status: "Disabled", count: 2, tone: "neutral" },
];

export default function Demo() {
  return (
    <DonutChart
      extension="docs.donut.center-summary"
      data={data}
      categoryField="status"
      valueField="count"
      toneField="tone"
      valueFormat={{ type: "integer" }}
      label="Plugin health"
      description="Plugin health distribution with a total in the donut centre and counts in the legend."
      center={{
        value: data.reduce((sum, row) => sum + row.count, 0),
        label: "Total",
        format: { type: "integer" },
      }}
      legend={{ position: "right", values: "value", interactive: false }}
      labels="none"
      height={240}
    />
  );
}
