import { Stepper } from "@plugmatica/ui-kit";
import { useState } from "react";

/** Non-linear, controlled selection with a permission-style local prerequisite. */
export default function StepperInteractiveDemo() {
  const [active, setActive] = useState(0);
  const [approved, setApproved] = useState(false);
  const steps = [
    { key: "draft", title: "Draft", description: "Prepare content" },
    { key: "review", title: "Review", description: "Check the details" },
    { key: "publish", title: "Publish", description: "Requires approval", disabled: !approved },
  ];
  const selectStep = (index: number) => setActive(index);
  const changeApproval = (checked: boolean) => {
    setApproved(checked);
    if (!checked && active === 2) setActive(1);
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <Stepper items={steps} value={active} onValueChange={selectStep} aria-label="Editorial workflow" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={approved} onChange={(event) => changeApproval(event.target.checked)} />
        Approve publication (local demo state)
      </label>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Selected: {steps[active].title}. {approved ? "Publish is selectable." : "Publish is disabled until approved."}
      </p>
      <p className="text-xs text-muted-foreground">Tab to a step and press Enter or Space; disabled steps cannot be selected.</p>
    </div>
  );
}
