import { DatePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

/** Uncontrolled date selection: the picker owns its value; feedback is local. */
export default function DatePickerBasicDemo() {
  const [lastSelection, setLastSelection] = useState<Date>();
  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="delivery-date"
      >
        Delivery date
      </Typography.Text>
      <DatePicker
        id="delivery-date"
        defaultValue={new Date(2026, 8, 9)}
        onValueChange={setLastSelection}
      />
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        {lastSelection
          ? `Selected locally: ${lastSelection.toLocaleDateString("en-GB")}.`
          : "Change the date to see local feedback (nothing is saved)."}
      </Typography.Text>
    </Stack>
  );
}
