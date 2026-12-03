import { Button, RangePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function RangePickerDemo() {
  const [range, setRange] = useState<[Date, Date]>([
    new Date(2026, 8, 8),
    new Date(2026, 8, 22),
  ]);
  return (
    <Stack width={384} gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Choose two endpoints in either order. The controlled range changes after
        the second click; OK only closes the calendar.
      </Typography.Text>
      <RangePicker
        value={range}
        onValueChange={setRange}
        aria-label="Reporting period"
      />
      <Button
        type="button"
        variant="outlined"
        onClick={() => setRange([new Date(2026, 8, 8), new Date(2026, 8, 22)])}
      >
        Restore reporting period
      </Button>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        Local period: {range[0].toLocaleDateString("en-GB")} –{" "}
        {range[1].toLocaleDateString("en-GB")}
      </Typography.Text>
    </Stack>
  );
}
