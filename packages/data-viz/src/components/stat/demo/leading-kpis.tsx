import { Stat } from "@plugmatica/data-viz";
import { Icons } from "@plugmatica/ui-kit";

export default function StatLeadingKpisDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
      }}
    >
      <Stat
        label="Total customers"
        value={1247}
        format={{ type: "integer" }}
        trend={{
          value: "12%",
          direction: "up",
          tone: "success",
          label: "from last 30 days",
        }}
        icon={<Icons.Users aria-hidden="true" />}
        iconLayout="leading"
        iconAlign="center"
        tone="primary"
        size="lg"
        variant="panel"
      />
      <Stat
        label="Active customers"
        value={1156}
        format={{ type: "integer" }}
        trend={{
          value: "8%",
          direction: "up",
          tone: "success",
          label: "from last 30 days",
        }}
        icon={<Icons.CircleCheck aria-hidden="true" />}
        iconLayout="leading"
        iconAlign="center"
        tone="success"
        size="lg"
        variant="panel"
      />
      <Stat
        label="New this month"
        value={23}
        format={{ type: "integer" }}
        trend={{
          value: "4%",
          direction: "up",
          tone: "success",
          label: "from last 30 days",
        }}
        icon={<Icons.UserPlus aria-hidden="true" />}
        iconLayout="leading"
        iconAlign="center"
        tone="info"
        size="lg"
        variant="panel"
      />
      <Stat
        label="Total revenue"
        value={2400000}
        format={{ type: "currency", currency: "USD" }}
        trend={{
          value: "15%",
          direction: "up",
          tone: "success",
          label: "from last 30 days",
        }}
        icon={<Icons.CircleDollarSign aria-hidden="true" />}
        iconLayout="leading"
        iconAlign="center"
        tone="warning"
        size="lg"
        variant="panel"
      />
    </div>
  );
}
