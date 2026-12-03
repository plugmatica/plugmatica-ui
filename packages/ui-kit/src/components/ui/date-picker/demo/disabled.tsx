import { Button, DatePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DatePickerDisabledDemo() {
  const [locked, setLocked] = useState(true);
  const [value, setValue] = useState<Date | undefined>(new Date(2026, 8, 9));
  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="approval-deadline"
      >
        Approval deadline
      </Typography.Text>
      <DatePicker
        id="approval-deadline"
        value={value}
        onValueChange={setValue}
        disabled={locked}
      />
      <Button
        type="button"
        variant="outlined"
        onClick={() => setLocked((previous) => !previous)}
      >
        {locked ? "Enable selection" : "Disable selection"}
      </Button>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {locked
          ? "Locked: the popup cannot open."
          : `Unlocked: ${value?.toLocaleDateString("en-GB") ?? "choose a date"}.`}
      </Typography.Text>
    </Stack>
  );
}
