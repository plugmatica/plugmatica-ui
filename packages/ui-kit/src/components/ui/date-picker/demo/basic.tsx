import { DatePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

/** Uncontrolled date selection: the picker owns its value; feedback is local. */
export default function DatePickerBasicDemo() {
  const [lastSelection, setLastSelection] = useState<Date>();
  return (
    <div className="max-w-sm space-y-3">
      <label htmlFor="delivery-date" className="block text-sm font-medium">Delivery date</label>
      <DatePicker
        id="delivery-date"
        defaultValue={new Date(2026, 8, 9)}
        onValueChange={setLastSelection}
      />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {lastSelection
          ? `Selected locally: ${lastSelection.toLocaleDateString("en-GB")}.`
          : "Change the date to see local feedback (nothing is saved)."}
      </p>
    </div>
  );
}
