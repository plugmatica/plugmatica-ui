import { TimePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

/** The field is uncontrolled; only the last change is reported to its owner. */
export default function TimePickerBasicDemo() {
  const [lastChange, setLastChange] = useState<string>();
  return (
    <div className="max-w-sm space-y-3">
      <label htmlFor="time-basic" className="block text-sm font-medium">
        Preferred call time
      </label>
      <TimePicker
        id="time-basic"
        defaultValue="09:00"
        minuteStep={30}
        onValueChange={setLastChange}
      />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {lastChange
          ? `Changed locally to ${lastChange} (24-hour time).`
          : "Choose another half-hour slot to see the change."}
      </p>
    </div>
  );
}
