import { Calendar, type CalendarView } from "@plugmatica/ui-kit";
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
    <div className="space-y-4">
      <p>
        Compare two independent resource calendars. Navigate, switch views, or
        use arrow keys in one; the other preserves its date and focus. Neither
        takes focus on mount.
      </p>
      <section aria-label="Support calendar">
        <h3>Support</h3>
        <Calendar
          date={firstDate}
          view={firstView}
          events={[]}
          onDateChange={setFirstDate}
          onViewChange={setFirstView}
          onDateSelect={(date) => setStatus(`Support: ${date.toDateString()}`)}
        />
      </section>
      <section aria-label="Operations calendar">
        <h3>Operations</h3>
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
      </section>
      <p role="status">{status}</p>
    </div>
  );
}
