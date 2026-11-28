import { Stat } from "@plugmatica/data-viz";

export default function StatTrendsDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
      }}
    >
      <Stat
        label="Orders"
        value={18420}
        format={{ type: "integer", notation: "compact" }}
        supportingText="Daily order volume"
        trend={{
          value: 7.2,
          format: { type: "percent" },
          direction: "up",
          tone: "success",
          label: "vs yesterday",
        }}
        variant="panel"
      />
      <Stat
        label="Claims"
        value={42}
        format={{ type: "integer" }}
        supportingText="Open customer claims"
        trend={{
          value: 3,
          format: { type: "integer" },
          direction: "up",
          tone: "danger",
          label: "vs last week",
        }}
        variant="panel"
        tone="danger"
        accent
      />
      <Stat
        label="Average dwell"
        value={43}
        format={{ type: "duration", unit: "minute" }}
        supportingText="Gate to release"
        trend={{
          value: -5,
          format: { type: "duration", unit: "minute" },
          direction: "down",
          tone: "success",
          label: "improvement",
        }}
        variant="panel"
        tone="warning"
      />
      <Stat
        label="Fill rate"
        value={98.2}
        format={{ type: "percent" }}
        supportingText="Warehouse fulfilment"
        trend={{
          value: 0,
          format: { type: "percent" },
          direction: "flat",
          tone: "neutral",
          label: "vs yesterday",
        }}
        variant="panel"
        tone="success"
      />
    </div>
  );
}
