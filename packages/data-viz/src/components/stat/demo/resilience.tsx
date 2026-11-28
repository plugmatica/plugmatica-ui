import { Stat } from "@plugmatica/data-viz";

export default function StatResilienceDemo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 12,
        }}
      >
        <Stat
          label="Orders"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="On-time"
          value={96.8}
          format={{ type: "percent" }}
          status={{ label: "Healthy", tone: "success" }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="Dwell"
          value={43}
          format={{ type: "duration", unit: "minute" }}
          trend={{
            value: -5,
            format: { type: "duration", unit: "minute" },
            direction: "down",
            tone: "success",
            label: "vs yesterday",
          }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="Claims"
          value={42}
          format={{ type: "integer" }}
          status={{ label: "Attention", tone: "danger" }}
          size="sm"
          variant="soft"
          tone="danger"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        <Stat
          label="International consolidated shipment value"
          value={12456789.42}
          format={{ type: "currency", currency: "GBP" }}
          supportingText="Current declared value across active consolidated loads"
          meta="Updated from finance 2 minutes ago"
          variant="panel"
        />
        <Stat
          label="Average processing time"
          value={0}
          supportingText="Waiting for the latest operational snapshot"
          progress={{ value: 0, label: "Loading target" }}
          variant="panel"
          loading
        />
        <Stat
          label="Open tasks"
          value={18}
          format={{ type: "integer" }}
          supportingText="No comparison available"
          variant="panel"
        />
      </div>
    </div>
  );
}
