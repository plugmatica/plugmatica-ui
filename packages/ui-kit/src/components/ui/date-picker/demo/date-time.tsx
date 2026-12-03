import { Button, DateTimePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DateTimePickerDemo() {
  // 09:15 is on a 15-minute grid but off a 30-minute grid.
  const [value, setValue] = useState<Date | undefined>(
    new Date(2026, 8, 9, 9, 15),
  );
  const [step, setStep] = useState(15);
  return (
    <Stack width={384} gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Pick a date and a 24-hour time. Changing the step never hides an
        existing appointment at 09:15.
      </Typography.Text>
      <DateTimePicker
        value={value}
        onValueChange={setValue}
        minuteStep={step}
        aria-label="Appointment date and time"
      />
      <Stack direction="row" wrap align="start" gap="sm">
        <Button
          type="button"
          variant={step === 15 ? "solid" : "outlined"}
          onClick={() => setStep(15)}
        >
          15-minute steps
        </Button>
        <Button
          type="button"
          variant={step === 30 ? "solid" : "outlined"}
          onClick={() => setStep(30)}
        >
          30-minute steps
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {value
          ? `Local appointment: ${value.toLocaleString("en-GB")}`
          : "No appointment"}{" "}
        · {step}-minute increments
      </Typography.Text>
    </Stack>
  );
}
