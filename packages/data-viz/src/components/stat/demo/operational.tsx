import { Stat } from "@plugmatica/data-viz";

export default function OperationalStatsDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
      }}
    >
      <Stat
        label="Cases processed"
        value={18420}
        format={{ type: "integer", notation: "compact" }}
        supportingText="Today across all sites"
        trend={{
          value: 7.2,
          format: { type: "percent" },
          direction: "up",
          tone: "success",
          label: "vs yesterday",
        }}
        status={{ label: "On plan", tone: "success" }}
        variant="panel"
      />
      <Stat
        label="On-time delivery"
        value={96.8}
        format={{ type: "percent" }}
        supportingText="Current delivery SLA"
        meta="Target 97%"
        status={{ label: "Near target", tone: "warning" }}
        progress={{ value: 96.8, label: "SLA attainment", tone: "warning" }}
        variant="panel"
        tone="warning"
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
          label: "vs yesterday",
        }}
        status={{ label: "Improving", tone: "success" }}
        variant="panel"
        tone="success"
      />
      <Stat
        label="Open claims"
        value={42}
        format={{ type: "integer" }}
        supportingText="Customer claims awaiting action"
        trend={{
          value: 3,
          format: { type: "integer" },
          direction: "up",
          tone: "danger",
          label: "vs last week",
        }}
        status={{ label: "Attention", tone: "danger" }}
        variant="soft"
        tone="danger"
        accent
      />
    </div>
  );
}
