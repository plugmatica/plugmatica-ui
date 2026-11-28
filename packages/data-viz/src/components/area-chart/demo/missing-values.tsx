import * as React from "react";
import { AreaChart } from "@plugmatica/data-viz";

const readings = [
  { day: "Mon", output: 56 },
  { day: "Tue", output: 63 },
  { day: "Wed", output: null },
  { day: "Thu", output: 71 },
  { day: "Fri", output: 67 },
];

export default function AreaMissingValuesDemo() {
  const [connectMissing, setConnectMissing] = React.useState(false);
  return (
    <section aria-label="Area chart missing-value policy">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input
          type="checkbox"
          checked={connectMissing}
          onChange={(event) => setConnectMissing(event.currentTarget.checked)}
        />
        Connect observations across missing days
      </label>
      <p role="status">
        {connectMissing ? "Gap connected (not an observed zero)" : "Missing Wednesday remains a gap"}
      </p>
      <AreaChart
        label="Daily energy output"
        description="The null observation on Wednesday represents missing telemetry, not a zero measurement."
        data={readings}
        x={{ field: "day", label: "Day" }}
        y={{ label: "MWh", includeZero: true }}
        series={[{ field: "output", label: "Output" }]}
        connectMissing={connectMissing}
        height={260}
      />
    </section>
  );
}
