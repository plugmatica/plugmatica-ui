import { Button, TimePicker } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimePickerControlledDemo() {
  const [value, setValue] = useState("09:10");
  const [step, setStep] = useState(15);

  return (
    <div className="max-w-sm space-y-3">
      <label htmlFor="time-controlled" className="block text-sm font-medium">
        Appointment time
      </label>
      <TimePicker
        id="time-controlled"
        value={value}
        onValueChange={setValue}
        minuteStep={step}
        aria-describedby="time-controlled-help"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outlined" onClick={() => setValue("14:30")}>Set 14:30</Button>
        <Button type="button" variant="outlined" onClick={() => setValue("")}>Clear</Button>
        <Button type="button" variant="text" onClick={() => setStep((previous) => previous === 15 ? 30 : 15)}>
          {step === 15 ? "Use 30-minute steps" : "Use 15-minute steps"}
        </Button>
      </div>
      <p id="time-controlled-help" className="text-sm text-muted-foreground">
        Existing 09:10 remains visible even though it is not on a {step}-minute increment.
      </p>
      <p role="status" aria-live="polite" className="text-sm">
        Controlled value: {value || "empty"}
      </p>
    </div>
  );
}
