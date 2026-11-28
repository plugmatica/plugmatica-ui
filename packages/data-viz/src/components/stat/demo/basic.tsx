import { Stat } from "@plugmatica/data-viz";

function DeliveryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M3 7h11v10H3z" />
      <path d="M14 10h4l3 3v4h-7z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

export default function BasicStatDemo() {
  return (
    <div style={{ maxWidth: 420 }}>
      <Stat
        label="On-time delivery"
        value={96.8}
        format={{ type: "percent" }}
        supportingText="Delivered within SLA"
        trend={{
          value: 0.6,
          format: { type: "percent" },
          direction: "up",
          tone: "success",
          label: "vs last week",
        }}
        status={{ label: "Near target", tone: "warning" }}
        meta="Target 97%"
        progress={{ value: 96.8, label: "SLA attainment", tone: "warning" }}
        footer="12,486 deliveries · Updated 5 minutes ago"
        icon={<DeliveryIcon />}
        size="lg"
        variant="panel"
        tone="warning"
        accent
      />
    </div>
  );
}
