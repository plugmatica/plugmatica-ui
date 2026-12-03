import {
  Stack,
  Typography,
  Button,
  Calendar,
  type CalendarEvent,
} from "@plugmatica/ui-kit";
import * as React from "react";

const events: CalendarEvent[] = [
  {
    id: "review",
    title: "Release review",
    start: new Date(2026, 8, 2, 10, 0),
    end: new Date(2026, 8, 2, 11, 0),
  },
];

export default function CalendarKeyboardDemo() {
  const [date, setDate] = React.useState(new Date(2026, 8, 1));
  const [rtl, setRtl] = React.useState(false);
  const [status, setStatus] = React.useState(
    "Use arrow keys to move date focus.",
  );

  return (
    <Stack gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Arrow keys move date focus. Home/End move within the week. Page Up/Down
        changes month. Enter selects a date; Space runs the day action. In RTL,
        the horizontal arrow directions follow the visual calendar.
      </Typography.Text>
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setRtl((value) => !value)}
        >
          {rtl ? "Use LTR keyboard layout" : "Use RTL keyboard layout"}
        </Button>
      </Stack>
      <Stack gap="sm" dir={rtl ? "rtl" : "ltr"}>
        <Calendar
          events={events}
          date={date}
          view="month"
          onDateChange={setDate}
          onDateSelect={(next) => setStatus(`Selected ${next.toDateString()}`)}
          onSlotActivate={(next) =>
            setStatus(`Day action: ${next.toDateString()}`)
          }
        />
      </Stack>
      <Typography.Text as="p" size="sm" role="status">
        {status}
      </Typography.Text>
    </Stack>
  );
}
