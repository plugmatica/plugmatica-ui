import { Button, DatePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function DatePickerWeekStartDemo() {
  const [mondayFirst, setMondayFirst] = useState(true);
  const [date, setDate] = useState(new Date(2026, 8, 9));
  return (
    <Stack width={384} gap="md">
      <DatePicker
        value={date}
        onValueChange={setDate}
        firstDayOfWeek={mondayFirst ? 1 : 0}
        aria-label="Delivery date with configured week start"
      />
      <Button
        type="button"
        variant="outlined"
        onClick={() => setMondayFirst((current) => !current)}
      >
        Switch to {mondayFirst ? "Sunday" : "Monday"}-first
      </Button>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {mondayFirst ? "Monday" : "Sunday"} is the first calendar column; Home
        and End jump to the first/last day of that week. Selected:{" "}
        {date.toLocaleDateString("en-GB")}.
      </Typography.Text>
    </Stack>
  );
}
