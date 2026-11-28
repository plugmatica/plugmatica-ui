import * as React from "react";
import { Accordion, Button } from "@plugmatica/ui-kit";

const sections = [
  { value: "profile", label: "Profile", content: "Name, avatar and contact details for this local example." },
  { value: "security", label: "Security", content: "Password, multifactor authentication and recovery options." },
  { value: "notifications", label: "Notifications", content: "Choose which workspace updates you receive." },
];
const allValues = sections.map(({ value }) => value);

export default function AccordionMultipleDemo() {
  const [expanded, setExpanded] = React.useState<string[]>(["profile"]);
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outlined" size="sm" onClick={() => setExpanded([...allValues])} disabled={expanded.length === allValues.length}>
          Expand all
        </Button>
        <Button variant="outlined" size="sm" onClick={() => setExpanded([])} disabled={expanded.length === 0}>
          Collapse all
        </Button>
      </div>
      <Accordion type="multiple" items={sections} value={expanded} onValueChange={setExpanded} />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {expanded.length} of {sections.length} sections expanded
      </p>
    </div>
  );
}
