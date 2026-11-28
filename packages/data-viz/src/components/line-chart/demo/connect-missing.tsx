import * as React from "react";
import { LineChart } from "@plugmatica/data-viz";

type Row = { day: string; measured: number | null };
const data: Row[] = [
  { day: "Mon", measured: 42 },
  { day: "Tue", measured: 45 },
  { day: "Wed", measured: null },
  { day: "Thu", measured: 51 },
  { day: "Fri", measured: 49 },
];

export default function ConnectMissingLineChartDemo() {
  const [connectMissing, setConnectMissing] = React.useState(true);
  return (
    <section aria-label="Line gap connection policy">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={connectMissing}
          onChange={(event) => setConnectMissing(event.currentTarget.checked)}
        />
        Connect across missing observations
      </label>
      <p role="status">
        {connectMissing
          ? "Tuesday and Thursday are connected; Wednesday is still unobserved."
          : "The line breaks at Wednesday’s unobserved reading."}
      </p>
      <LineChart
        label="Estimated continuity"
        description="The missing Wednesday reading is never treated as an observed zero; choose whether to join neighbouring points."
        data={data}
        x={{ field: "day", label: "Day" }}
        y={{ label: "Reading", includeZero: false }}
        connectMissing={connectMissing}
        series={[{ field: "measured", label: "Measured" }]}
      />
    </section>
  );
}
