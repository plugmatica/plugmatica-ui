import * as React from "react";
import { Accordion } from "@plugmatica/ui-kit";

const items = [
  { value: "general", label: "General", content: "Everyone can review these workspace defaults." },
  { value: "billing", label: "Billing (disabled in this example)", content: "This section cannot be opened while disabled.", disabled: true },
  { value: "security", label: "Security", content: "Session limits and sign-in policies." },
];

export default function AccordionDisabledDemo() {
  const [lastOpen, setLastOpen] = React.useState("general");
  return (
    <div className="w-full max-w-xl space-y-2">
      <Accordion type="single" collapsible defaultValue="general" items={items} onValueChange={setLastOpen} />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Open section: {lastOpen || "none"}. Billing cannot be selected in this demonstration.
      </p>
    </div>
  );
}
