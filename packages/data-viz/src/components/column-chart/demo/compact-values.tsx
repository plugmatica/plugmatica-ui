import { ColumnChart } from "@plugmatica/data-viz";
const data = [
  { region: "NI", cases: 1284000 },
  { region: "ROI", cases: 914000 },
  { region: "GB", cases: 642000 },
];
export default function CompactColumnChartDemo() {
  return (
    <ColumnChart
      label="Regional case volume"
      description="Compact notation keeps large value axes readable."
      data={data}
      x={{ field: "region", label: "Region" }}
      y={{
        label: "Cases",
        min: 0,
        format: { type: "integer", notation: "compact" },
      }}
      series={[
        {
          field: "cases",
          label: "Cases",
          format: { type: "integer", notation: "compact" },
        },
      ]}
    />
  );
}
