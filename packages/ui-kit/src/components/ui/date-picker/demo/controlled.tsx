import { Button, DatePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DatePickerControlledDemo() {
  const [value, setValue] = useState<Date | undefined>(new Date(2026, 8, 9));
  return (
    <Stack width={384} gap="sm">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        htmlFor="controlled-delivery"
      >
        Controlled delivery date
      </Typography.Text>
      <DatePicker
        id="controlled-delivery"
        value={value}
        onValueChange={setValue}
        onClear={() => setValue(undefined)}
        clearLabel="Clear delivery date"
        aria-describedby="controlled-delivery-status"
      />
      <Stack direction="row" wrap align="start" gap="sm">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setValue(new Date(2026, 8, 10))}
        >
          Set 10 September
        </Button>
        <Button
          type="button"
          variant="text"
          onClick={() => setValue(undefined)}
        >
          Reset externally
        </Button>
      </Stack>
      <Typography.Text
        as="p"
        size="sm"
        id="controlled-delivery-status"
        role="status"
        aria-live="polite"
      >
        {value
          ? `Controlled value: ${value.toLocaleDateString("en-GB")}`
          : "Controlled value: empty"}
      </Typography.Text>
    </Stack>
  );
}
