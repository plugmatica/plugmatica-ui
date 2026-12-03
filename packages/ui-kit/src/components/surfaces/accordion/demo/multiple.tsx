import * as React from "react";
import { Stack, Typography, Accordion, Button } from "@plugmatica/ui-kit";

const sections = [
  {
    value: "profile",
    label: "Profile",
    content: "Name, avatar and contact details for this local example.",
  },
  {
    value: "security",
    label: "Security",
    content: "Password, multifactor authentication and recovery options.",
  },
  {
    value: "notifications",
    label: "Notifications",
    content: "Choose which workspace updates you receive.",
  },
];
const allValues = sections.map(({ value }) => value);

export default function AccordionMultipleDemo() {
  const [expanded, setExpanded] = React.useState<string[]>(["profile"]);
  return (
    <Stack width={576} gap="md">
      <Stack direction="row" gap="sm" wrap>
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setExpanded([...allValues])}
          disabled={expanded.length === allValues.length}
        >
          Expand all
        </Button>
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setExpanded([])}
          disabled={expanded.length === 0}
        >
          Collapse all
        </Button>
      </Stack>
      <Accordion
        chevronPosition="start"
        type="multiple"
        items={sections}
        value={expanded}
        onValueChange={setExpanded}
      />
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        {expanded.length} of {sections.length} sections expanded
      </Typography.Text>
    </Stack>
  );
}
