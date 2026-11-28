import { Calendar, type CalendarEvent } from "@plugmatica/ui-kit";
import * as React from "react";

const anchor = new Date(2026, 8, 9, 9, 0);
const events: CalendarEvent[] = [
  { id: "handover", title: "Warehouse handover", start: new Date(2026, 8, 9, 10, 0), end: new Date(2026, 8, 9, 11, 30) },
];

export default function CalendarDensityDemo() {
  const [hourHeight, setHourHeight] = React.useState(36);
  const [opened, setOpened] = React.useState(false);
  return (
    <div className="space-y-3">
      <label className="flex flex-wrap items-center gap-2" htmlFor="calendar-hour-height">
        Hourly row height
        <select id="calendar-hour-height" value={hourHeight} onChange={(event) => setHourHeight(Number(event.target.value))}>
          <option value={36}>36px · compact</option>
          <option value={60}>60px · standard</option>
          <option value={84}>84px · expanded</option>
        </select>
      </label>
      <p>This setting resizes the hourly slots and event geometry together without changing shared theme tokens.</p>
      <Calendar date={anchor} view="day" events={events} hourHeight={hourHeight} hideHeader
        onEventClick={() => setOpened(true)} />
      <p role="status">{hourHeight}px per hour. {opened ? "Event opened in read-only preview." : "Choose the event to inspect it."}</p>
    </div>
  );
}
