import {
  Stack,
  Typography,
  Select,
  Calendar,
  type CalendarEvent,
} from "@plugmatica/ui-kit";
import * as React from "react";

const anchor = new Date(2026, 8, 9, 9, 0);
const events: CalendarEvent[] = [
  {
    id: "handover",
    title: "Warehouse handover",
    start: new Date(2026, 8, 9, 10, 0),
    end: new Date(2026, 8, 9, 11, 30),
  },
];

export default function CalendarDensityDemo() {
  const [hourHeight, setHourHeight] = React.useState(36);
  const [opened, setOpened] = React.useState(false);
  const fieldId = React.useId();
  return (
    <Stack gap="md">
      <Stack width={240} gap="xs">
        <Typography.Text as="label" htmlFor={fieldId} weight="medium">
          Hourly row height
        </Typography.Text>
        <Select
          triggerProps={{ id: fieldId }}
          value={String(hourHeight)}
          onValueChange={(value) => setHourHeight(Number(value))}
          options={[
            { value: "36", label: "36px · compact" },
            { value: "60", label: "60px · standard" },
            { value: "84", label: "84px · expanded" },
          ]}
        />
      </Stack>
      <Typography.Text as="p">
        This setting resizes the hourly slots and event geometry together
        without changing shared theme tokens.
      </Typography.Text>
      <Calendar
        date={anchor}
        view="day"
        events={events}
        hourHeight={hourHeight}
        hideHeader
        onEventClick={() => setOpened(true)}
      />
      <Typography.Text as="p" role="status">
        {hourHeight}px per hour.{" "}
        {opened
          ? "Event opened in read-only preview."
          : "Choose the event to inspect it."}
      </Typography.Text>
    </Stack>
  );
}
