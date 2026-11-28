import { Button, DateTimePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DateTimePickerDemo() {
  // 09:15 is on a 15-minute grid but off a 30-minute grid.
  const [value, setValue] = useState<Date | undefined>(new Date(2026, 8, 9, 9, 15));
  const [step, setStep] = useState(15);
  return (
    <div className="max-w-sm space-y-3">
      <p className="text-sm text-muted-foreground">
        Pick a date and a 24-hour time. Changing the step never hides an existing appointment at 09:15.
      </p>
      <DateTimePicker value={value} onValueChange={setValue} minuteStep={step} aria-label="Appointment date and time" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={step === 15 ? "solid" : "outlined"} onClick={() => setStep(15)}>15-minute steps</Button>
        <Button type="button" variant={step === 30 ? "solid" : "outlined"} onClick={() => setStep(30)}>30-minute steps</Button>
      </div>
      <p role="status" aria-live="polite" className="text-sm">
        {value ? `Local appointment: ${value.toLocaleString("en-GB")}` : "No appointment"} · {step}-minute increments
      </p>
    </div>
  );
}
