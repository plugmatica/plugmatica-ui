import { Button, DatePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DatePickerDisabledDemo() {
  const [locked, setLocked] = useState(true);
  const [value, setValue] = useState<Date | undefined>(new Date(2026, 8, 9));
  return (
    <div className="max-w-sm space-y-3">
      <label htmlFor="approval-deadline" className="block text-sm font-medium">Approval deadline</label>
      <DatePicker id="approval-deadline" value={value} onValueChange={setValue} disabled={locked} />
      <Button type="button" variant="outlined" onClick={() => setLocked((previous) => !previous)}>
        {locked ? "Enable selection" : "Disable selection"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm">
        {locked ? "Locked: the popup cannot open." : `Unlocked: ${value?.toLocaleDateString("en-GB") ?? "choose a date"}.`}
      </p>
    </div>
  );
}
