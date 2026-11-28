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

const sharedProps = {
  value: 96.8,
  format: { type: "percent" as const },
  supportingText: "Delivered within SLA",
  meta: "Target 97%",
  icon: <DeliveryIcon />,
  variant: "panel" as const,
};

export default function StatIconLayoutsDemo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: 16,
        alignItems: "stretch",
      }}
    >
      <div style={{ display: "grid", gap: 8 }}>
        <strong>Inline (default)</strong>
        <Stat
          {...sharedProps}
          label="On-time delivery"
          footer="Icon stays in the label row"
        />
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <strong>Leading · top</strong>
        <Stat
          {...sharedProps}
          label="On-time delivery"
          iconLayout="leading"
          iconAlign="top"
          footer="Icon aligns with the start of the metric body"
        />
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <strong>Leading · center</strong>
        <Stat
          {...sharedProps}
          label="On-time delivery"
          iconLayout="leading"
          iconAlign="center"
          footer="Icon centres beside the complete metric body"
        />
      </div>
    </div>
  );
}
