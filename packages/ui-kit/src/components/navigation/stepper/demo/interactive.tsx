import { Stack, Checkbox, Typography, Stepper } from "@plugmatica/ui-kit";
import { useState } from "react";

/** Non-linear, controlled selection with a permission-style local prerequisite. */
export default function StepperInteractiveDemo() {
  const [active, setActive] = useState(0);
  const [approved, setApproved] = useState(false);
  const steps = [
    { key: "draft", title: "Draft", description: "Prepare content" },
    { key: "review", title: "Review", description: "Check the details" },
    {
      key: "publish",
      title: "Publish",
      description: "Requires approval",
      disabled: !approved,
    },
  ];
  const selectStep = (index: number) => setActive(index);
  const changeApproval = (checked: boolean) => {
    setApproved(checked);
    if (!checked && active === 2) setActive(1);
  };

  return (
    <Stack gap="lg" fullWidth>
      <Stepper
        items={steps}
        value={active}
        onValueChange={selectStep}
        aria-label="Editorial workflow"
      />
      <Checkbox
        label="Approve publication (local demo state)"
        checked={approved}
        onCheckedChange={(checked) => changeApproval(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        Selected: {steps[active].title}.{" "}
        {approved
          ? "Publish is selectable."
          : "Publish is disabled until approved."}
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted">
        Tab to a step and press Enter or Space; disabled steps cannot be
        selected.
      </Typography.Text>
    </Stack>
  );
}
