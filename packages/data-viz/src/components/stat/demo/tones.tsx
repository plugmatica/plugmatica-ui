import { Stat } from "@plugmatica/data-viz";

export default function StatTonesDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16,
      }}
    >
      <Stat
        label="Backlog"
        value={63}
        format={{ type: "integer" }}
        tone="neutral"
        variant="soft"
        status={{ label: "Stable", tone: "neutral" }}
        supportingText="Open work items"
      />
      <Stat
        label="Active"
        value={1284}
        format={{ type: "integer" }}
        tone="primary"
        variant="soft"
        status={{ label: "Live", tone: "primary" }}
        supportingText="Customer records"
      />
      <Stat
        label="On time"
        value={96.8}
        format={{ type: "percent" }}
        tone="success"
        variant="soft"
        status={{ label: "Healthy", tone: "success" }}
        supportingText="Delivery SLA"
      />
      <Stat
        label="In transit"
        value={214}
        format={{ type: "integer" }}
        tone="info"
        variant="soft"
        status={{ label: "Moving", tone: "info" }}
        supportingText="Current loads"
      />
      <Stat
        label="At risk"
        value={17}
        format={{ type: "integer" }}
        tone="warning"
        variant="soft"
        status={{ label: "Watch", tone: "warning" }}
        supportingText="Loads approaching SLA"
      />
      <Stat
        label="Late"
        value={4}
        format={{ type: "integer" }}
        tone="danger"
        variant="soft"
        status={{ label: "Action", tone: "danger" }}
        supportingText="Loads outside SLA"
      />
    </div>
  );
}
