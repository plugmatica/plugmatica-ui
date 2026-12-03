import {
  Stack,
  Typography,
  Calendar,
  type CalendarView,
} from "@plugmatica/ui-kit";
import * as React from "react";
const anchor = new Date(2026, 8, 1);
export default function IndependentCalendarsDemo() {
  const [firstDate, setFirstDate] = React.useState(anchor);
  const [secondDate, setSecondDate] = React.useState(anchor);
  const [firstView, setFirstView] = React.useState<CalendarView>("month");
  const [secondView, setSecondView] = React.useState<CalendarView>("month");
  const [status, setStatus] = React.useState(
    "Focus remains in the calendar you interact with.",
  );
  return (
    <Stack gap="lg">
      <Typography.Text as="p">
        Compare two independent resource calendars. Navigate, switch views, or
        use arrow keys in one; the other preserves its date and focus. Neither
        takes focus on mount.
      </Typography.Text>
      <Stack gap="sm" role="region" aria-label="Support calendar">
        <Typography.Text as="h3" size="sm" weight="bold">
          Support
        </Typography.Text>
        <Calendar
          date={firstDate}
          view={firstView}
          events={[]}
          onDateChange={setFirstDate}
          onViewChange={setFirstView}
          onDateSelect={(date) => setStatus(`Support: ${date.toDateString()}`)}
        />
      </Stack>
      <Stack gap="sm" role="region" aria-label="Operations calendar">
        <Typography.Text as="h3" size="sm" weight="bold">
          Operations
        </Typography.Text>
        <Calendar
          date={secondDate}
          view={secondView}
          events={[]}
          onDateChange={setSecondDate}
          onViewChange={setSecondView}
          onDateSelect={(date) =>
            setStatus(`Operations: ${date.toDateString()}`)
          }
        />
      </Stack>
      <Typography.Text as="p" role="status">
        {status}
      </Typography.Text>
    </Stack>
  );
}
