import * as React from "react";
import { AreaChart } from "@plugmatica/data-viz";
import { Button } from "@plugmatica/ui-kit";

type View = "ready" | "loading" | "empty" | "error";
const values = [{ day: "Mon", units: 12 }, { day: "Tue", units: 17 }];
const options: { id: View; label: string }[] = [
  { id: "ready", label: "Ready" },
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "error", label: "Error" },
];

export default function AreaChartStatesDemo() {
  const [view, setView] = React.useState<View>("ready");
  return (
    <section aria-label="AreaChart lifecycle states">
      <div role="group" aria-label="Select data state" style={{ display: "flex", flexWrap: "wrap", gap: "var(--pm-space-2)" }}>
        {options.map(({ id, label }) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={view === id ? "solid" : "outlined"}
            color={view === id ? "primary" : "default"}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      <p role="status">Visible state: {view}</p>
      <AreaChart
        label="Energy consumption"
        description="State transitions of the same chart without changing its public API."
        data={view === "empty" ? [] : values}
        x={{ field: "day", label: "Day" }}
        series={[{ field: "units", label: "MWh" }]}
        loading={view === "loading"}
        loadingMessage="Refreshing chart data…"
        errorMessage={view === "error" ? "Telemetry service unavailable." : undefined}
        emptyMessage="No readings in the selected period."
        height={240}
      />
    </section>
  );
}
