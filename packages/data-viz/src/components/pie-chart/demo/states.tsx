import * as React from "react";
import { PieChart } from "@plugmatica/data-viz";
import { Button } from "@plugmatica/ui-kit";

type View = "ready" | "loading" | "empty" | "error";
const options: { value: View; title: string }[] = [
  { value: "ready", title: "Ready" },
  { value: "loading", title: "Loading" },
  { value: "empty", title: "No positive counts" },
  { value: "error", title: "Error" },
];
const valid = [
  { reason: "Complete", count: 16 },
  { reason: "Awaiting review", count: 4 },
];
const nonPositive = [
  { reason: "Unreported", count: 0 },
  { reason: "Reversed", count: -2 },
];

export default function PieChartStatesDemo() {
  const [view, setView] = React.useState<View>("ready");
  return (
    <section aria-label="PieChart lifecycle states">
      <div role="group" aria-label="Select pie chart state" style={{ display: "flex", flexWrap: "wrap", gap: "var(--pm-space-2)" }}>
        {options.map(({ value, title }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={view === value ? "solid" : "outlined"}
            color={view === value ? "primary" : "default"}
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {title}
          </Button>
        ))}
      </div>
      <p role="status">Visible state: {view}</p>
      <PieChart
        label="Completion mix"
        description="Non-positive values never create phantom slices; the same chart provides accessible loading, empty and error states."
        data={view === "empty" ? nonPositive : valid}
        categoryField="reason"
        valueField="count"
        legend={{ position: "bottom" }}
        loading={view === "loading"}
        loadingMessage="Checking report data…"
        emptyMessage="No positive category totals in this period."
        errorMessage={view === "error" ? "Report data is unavailable." : undefined}
        height={250}
      />
    </section>
  );
}
