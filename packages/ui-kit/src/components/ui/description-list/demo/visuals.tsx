import { Stack, Typography, Button, DescriptionList } from "@plugmatica/ui-kit";
import { useState } from "react";

const items = [
  { label: "User ID", value: "usr_123456789", status: "default" as const },
  { label: "Account Status", value: "Active", status: "success" as const },
  { label: "Subscription", value: "Premium Plan", status: "info" as const },
  {
    label: "Security Alert",
    value: "Unusual activity detected",
    status: "warning" as const,
  },
  { label: "Payment Method", value: "Expired", status: "error" as const },
];

export default function DescriptionListVisualsDemo() {
  const [zebra, setZebra] = useState(true);
  const [dividers, setDividers] = useState(true);
  return (
    <Stack gap="md" width={672}>
      <Stack direction="row" wrap gap="sm">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setZebra((current) => !current)}
        >
          {zebra ? "Hide" : "Show"} zebra rows
        </Button>
        <Button
          type="button"
          variant="outlined"
          onClick={() => setDividers((current) => !current)}
        >
          {dividers ? "Hide" : "Show"} dividers
        </Button>
      </Stack>
      <DescriptionList
        items={items}
        zebra={zebra}
        dividers={dividers}
        fixedLabelWidth
      />
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        Zebra {zebra ? "on" : "off"}; dividers {dividers ? "on" : "off"}. Status
        meanings remain available to screen readers.
      </Typography.Text>
    </Stack>
  );
}
