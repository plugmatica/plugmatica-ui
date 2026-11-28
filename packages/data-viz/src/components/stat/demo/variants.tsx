import { Stat } from "@plugmatica/data-viz";

export default function StatVariantsDemo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        <Stat
          label="Plain"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Composed directly inside an existing Card"
          variant="plain"
        />
        <Stat
          label="Panel"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Standalone dashboard KPI"
          variant="panel"
          accent
        />
        <Stat
          label="Soft"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Semantic emphasis without an alert treatment"
          variant="soft"
          tone="info"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          alignItems: "stretch",
        }}
      >
        <Stat
          label="Small · dense"
          value={18400}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Compact operational grid"
          size="sm"
          variant="panel"
        />
        <Stat
          label="Default · dashboard"
          value={184200}
          format={{ type: "integer", notation: "compact" }}
          supportingText="Standard overview metric"
          trend={{
            value: 4.2,
            format: { type: "percent" },
            direction: "up",
            tone: "success",
            label: "vs last week",
          }}
          size="md"
          variant="panel"
        />
        <Stat
          label="Large · hero"
          value={1245000}
          format={{ type: "currency", currency: "GBP", notation: "compact" }}
          supportingText="Executive summary metric"
          status={{ label: "On plan", tone: "success" }}
          size="lg"
          variant="panel"
          tone="success"
          accent
        />
      </div>
    </div>
  );
}
