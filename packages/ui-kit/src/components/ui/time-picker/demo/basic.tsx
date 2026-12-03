import { TimePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

/** The field is uncontrolled; only the last change is reported to its owner. */
export default function TimePickerBasicDemo() {
  const [lastChange, setLastChange] = useState<string>();
  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="time-basic"
      >
        Preferred call time
      </Typography.Text>
      <TimePicker
        id="time-basic"
        defaultValue="09:00"
        minuteStep={30}
        onValueChange={setLastChange}
      />
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        {lastChange
          ? `Changed locally to ${lastChange} (24-hour time).`
          : "Choose another half-hour slot to see the change."}
      </Typography.Text>
    </Stack>
  );
}
