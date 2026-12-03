import { Button, TimeRangePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimeRangePickerDemo() {
  const [range, setRange] = useState<[string, string]>(["08:00", "17:00"]);
  const isValid = Boolean(range[0] && range[1] && range[0] < range[1]);

  return (
    <Stack width={640} gap="md">
      <Typography.Text as="p" size="sm" weight="medium" id="time-range-label">
        Shift start and end
      </Typography.Text>
      <TimeRangePicker
        value={range}
        onValueChange={setRange}
        placeholder={["Shift start", "Shift end"]}
        minuteStep={30}
      />
      <Button
        type="button"
        variant="outlined"
        onClick={() => setRange(["08:00", "17:00"])}
      >
        Restore standard shift
      </Button>
      <Typography.Text
        as="p"
        size="sm"
        id="time-range-status"
        role="status"
        aria-live="polite"
      >
        {isValid
          ? `Local shift: ${range[0]}–${range[1]}.`
          : "Choose an end time later than the start time."}
      </Typography.Text>
      <Typography.Text as="p" size="sm" color="muted">
        The range picker exposes both values; the form owns ordering and
        business validation.
      </Typography.Text>
    </Stack>
  );
}
