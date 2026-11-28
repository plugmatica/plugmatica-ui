import * as React from "react";
import { Stat } from "@plugmatica/data-viz";
import { Button } from "@plugmatica/ui-kit";

export default function StatProgressPrecisionDemo() {
  const [value, setValue] = React.useState(0.4);
  return (
    <section aria-label="Bounded metric progress precision" style={{ display: "grid", gap: "var(--pm-space-3)" }}>
      <label style={{ display: "grid", gap: "var(--pm-space-2)" }}>
        Completion (0 to 100)
        <input type="range" min={0} max={100} step={0.1} value={value} onChange={(event) => setValue(Number(event.currentTarget.value))} />
      </label>
      <div style={{ display: "flex", gap: "var(--pm-space-2)", flexWrap: "wrap" }}>
        <Button type="button" size="sm" variant="outlined" onClick={() => setValue(0.4)}>0.4% (started)</Button>
        <Button type="button" size="sm" variant="outlined" onClick={() => setValue(99.8)}>99.8% (not complete)</Button>
        <Button type="button" size="sm" variant="outlined" onClick={() => setValue(100)}>100% (complete)</Button>
      </div>
      <p role="status">Actual progress: {value.toFixed(1)}%. The displayed label must not round a partial value to 0% or 100%.</p>
      <Stat label="Processing complete" value={value} format={{ type: "percent", maximumFractionDigits: 1 }} variant="panel" progress={{ value, label: "Completed work", max: 100, tone: "info" }} />
    </section>
  );
}
