import { LineChart } from "@plugmatica/data-viz";
type Row = { day: string; measured: number | null };
const data: Row[] = [
  { day: "Mon", measured: 42 },
  { day: "Tue", measured: 45 },
  { day: "Wed", measured: null },
  { day: "Thu", measured: 51 },
  { day: "Fri", measured: 49 },
];
export default function MissingValuesLineChartDemo() {
  return (
    <LineChart
      label="Temperature readings"
      description="Missing data remains visible as a gap by default."
      data={data}
      x={{ field: "day", label: "Day" }}
      y={{ label: "Reading", includeZero: false }}
      series={[{ field: "measured", label: "Measured" }]}
    />
  );
}
