import * as React from "react";
import { Stack, Typography, Accordion } from "@plugmatica/ui-kit";

const items = [
  {
    value: "general",
    label: "General",
    content: "Everyone can review these workspace defaults.",
  },
  {
    value: "billing",
    label: "Billing (disabled in this example)",
    content: "This section cannot be opened while disabled.",
    disabled: true,
  },
  {
    value: "security",
    label: "Security",
    content: "Session limits and sign-in policies.",
  },
];

export default function AccordionDisabledDemo() {
  const [lastOpen, setLastOpen] = React.useState("general");
  return (
    <Stack width={576} gap="sm">
      <Accordion
        type="single"
        collapsible
        defaultValue="general"
        items={items}
        onValueChange={setLastOpen}
      />
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        Open section: {lastOpen || "none"}. Billing cannot be selected in this
        demonstration.
      </Typography.Text>
    </Stack>
  );
}
