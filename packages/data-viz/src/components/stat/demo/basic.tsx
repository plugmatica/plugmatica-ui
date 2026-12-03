import { Icon, Stack } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";

export default function BasicStatDemo() {
  return (
    <Stack width={420}>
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
        icon={<Icon name="Truck" />}
        size="lg"
        variant="panel"
        tone="warning"
        accent
      />
    </Stack>
  );
}
