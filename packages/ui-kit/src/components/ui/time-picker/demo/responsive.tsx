import { TimeRangePicker, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function TimeRangePickerResponsiveDemo() {
  const [range, setRange] = useState<[string, string]>(["08:00", "17:00"]);
  return (
    <Stack width={320} gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        This narrow containing panel stacks the start and end fields. It is
        container-responsive, not viewport-responsive.
      </Typography.Text>
      <TimeRangePicker
        value={range}
        onValueChange={setRange}
        placeholder={["Workday begins", "Workday ends"]}
        minuteStep={30}
      />
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        Local hours: {range[0]}–{range[1]}
      </Typography.Text>
    </Stack>
  );
}
