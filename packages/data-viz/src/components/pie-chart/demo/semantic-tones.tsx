import { PieChart } from "@plugmatica/data-viz";

const data = [
  { status: "Healthy", count: 9, tone: "success" },
  { status: "Degraded", count: 2, tone: "warning" },
  { status: "Unhealthy", count: 1, tone: "danger" },
  { status: "Disabled", count: 2, tone: "neutral" },
];

export default function Demo() {
  return (
    <PieChart
      extension="docs.pie.semantic-tones"
      data={data}
      categoryField="status"
      valueField="count"
      toneField="tone"
      valueFormat={{ type: "integer" }}
      label="Plugin status distribution"
      description="Semantic status tones are shared by the slices and counted legend."
      legend={{ position: "right", values: "value", interactive: false }}
      labels="none"
      height={240}
    />
  );
}
