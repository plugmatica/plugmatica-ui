import { Stepper, type StepItem } from "@plugmatica/ui-kit";
import { AlertCircle, Star } from "lucide-react";
import { useState } from "react";

const stages: StepItem[] = [
  { key: "checked", title: "Checked", description: "Validation complete", status: "completed" },
  { key: "in-progress", title: "In progress", description: "Current task", status: "active" },
  { key: "waiting", title: "Waiting", description: "Scheduled for later", status: "pending" },
  { key: "failed", title: "Failed", description: "Connection refused", status: "error", icon: <AlertCircle aria-hidden="true" /> },
  { key: "milestone", title: "Milestone", description: "Custom success glyph", status: "completed", icon: <Star aria-hidden="true" /> },
];

/** Show explicit statuses, custom-icon precedence and the numbered-indicator option. */
export default function StepperStatusDemo() {
  const [showNumbers, setShowNumbers] = useState(true);

  return (
    <div className="flex w-full flex-col gap-5">
      <Stepper items={stages} value={1} showStepNumbers={showNumbers} direction="vertical" aria-label="System checks" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={showNumbers} onChange={(event) => setShowNumbers(event.target.checked)} />
        Show step numbers when no status or custom glyph is available
      </label>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Numbers {showNumbers ? "enabled" : "hidden"}; completed and error status glyphs take precedence.
      </p>
    </div>
  );
}
