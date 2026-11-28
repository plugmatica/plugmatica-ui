import { Stat } from "@plugmatica/data-viz";

export default function StatFormattingDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
      }}
    >
      <Stat
        label="Revenue"
        value={4608000}
        format={{ type: "currency", currency: "GBP" }}
        supportingText="Auto compacted to useful KPI precision"
        meta="£4.608M · exact value on hover"
        status={{ label: "On plan", tone: "success" }}
        variant="panel"
      />
      <Stat
        label="Service"
        value={97.4}
        format={{ type: "percent" }}
        supportingText="On-time delivery"
        trend={{
          value: 0.6,
          format: { type: "percent" },
          direction: "up",
          tone: "success",
          label: "week on week",
        }}
        variant="panel"
        tone="success"
        accent
      />
      <Stat
        label="Dwell"
        value={43}
        format={{ type: "duration", unit: "minute" }}
        supportingText="Average vehicle dwell"
        trend={{
          value: -5,
          format: { type: "duration", unit: "minute" },
          direction: "down",
          tone: "success",
          label: "vs yesterday",
        }}
        status={{ label: "Improving", tone: "success" }}
        variant="panel"
        tone="warning"
      />
      <Stat
        label="Exact invoice value"
        value={124500}
        format={{ type: "currency", currency: "GBP" }}
        valueDisplay="full"
        supportingText="Full-value override for precision-first metrics"
        variant="panel"
      />
    </div>
  );
}
