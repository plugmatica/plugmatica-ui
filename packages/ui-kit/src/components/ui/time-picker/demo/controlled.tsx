import { Button, TimePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimePickerControlledDemo() {
  const [value, setValue] = useState("09:10");
  const [step, setStep] = useState(15);

  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="time-controlled"
      >
        Appointment time
      </Typography.Text>
      <TimePicker
        id="time-controlled"
        value={value}
        onValueChange={setValue}
        minuteStep={step}
        aria-describedby="time-controlled-help"
      />
      <Stack direction="row" wrap align="center" gap="sm">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setValue("14:30")}
        >
          Set 14:30
        </Button>
        <Button type="button" variant="outlined" onClick={() => setValue("")}>
          Clear
        </Button>
        <Button
          type="button"
          variant="text"
          onClick={() => setStep((previous) => (previous === 15 ? 30 : 15))}
        >
          {step === 15 ? "Use 30-minute steps" : "Use 15-minute steps"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" id="time-controlled-help">
        Existing 09:10 remains visible even though it is not on a {step}-minute
        increment.
      </Typography.Text>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        Controlled value: {value || "empty"}
      </Typography.Text>
    </Stack>
  );
}
