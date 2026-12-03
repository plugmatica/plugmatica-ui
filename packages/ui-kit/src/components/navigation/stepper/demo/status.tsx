import {
  Icon,
  Stack,
  Checkbox,
  Typography,
  Stepper,
  type StepItem,
} from "@plugmatica/ui-kit";
import { useState } from "react";

const stages: StepItem[] = [
  {
    key: "checked",
    title: "Checked",
    description: "Validation complete",
    status: "completed",
  },
  {
    key: "in-progress",
    title: "In progress",
    description: "Current task",
    status: "active",
  },
  {
    key: "waiting",
    title: "Waiting",
    description: "Scheduled for later",
    status: "pending",
  },
  {
    key: "failed",
    title: "Failed",
    description: "Connection refused",
    status: "error",
    icon: <Icon name="AlertCircle" aria-hidden="true" />,
  },
  {
    key: "milestone",
    title: "Milestone",
    description: "Custom success glyph",
    status: "completed",
    icon: <Icon name="Star" aria-hidden="true" />,
  },
];

/** Show explicit statuses, custom-icon precedence and the numbered-indicator option. */
export default function StepperStatusDemo() {
  const [showNumbers, setShowNumbers] = useState(true);

  return (
    <Stack gap="lg" fullWidth>
      <Stepper
        items={stages}
        value={1}
        showStepNumbers={showNumbers}
        direction="vertical"
        aria-label="System checks"
      />
      <Checkbox
        label="Show step numbers when no status or custom glyph is available"
        checked={showNumbers}
        onCheckedChange={(checked) => setShowNumbers(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        Numbers {showNumbers ? "enabled" : "hidden"}; completed and error status
        glyphs take precedence.
      </Typography.Text>
    </Stack>
  );
}
