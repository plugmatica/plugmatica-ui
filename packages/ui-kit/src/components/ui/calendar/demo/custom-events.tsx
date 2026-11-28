import { Calendar, type CalendarEvent } from "@plugmatica/ui-kit";
import * as React from "react";

const date = new Date(2026, 7, 17);
const events: CalendarEvent[] = [
  { id: "1", title: "Customer onboarding", start: new Date(2026, 7, 17, 10), end: new Date(2026, 7, 17, 11), color: "primary" },
  { id: "2", title: "Warehouse sync", start: new Date(2026, 7, 18, 14), end: new Date(2026, 7, 18, 15) },
];

export default function ReadOnlyCalendarDemo() {
  const [lastOpened, setLastOpened] = React.useState<string | null>(null);
  return (
    <div className="space-y-3">
      <p>Calendar can display plugin-owned event details without enabling edits or drag-and-drop.</p>
      <div className="h-[520px]">
        <Calendar date={date} view="week" events={events} hideHeader firstDayOfWeek={1}
          onEventClick={(event) => setLastOpened(event.title)}
          renderEvent={(event) => <span className="font-medium">{event.title}</span>}
        />
      </div>
      <p role="status">{lastOpened ? `Opened ${lastOpened} (read-only preview).` : "Choose an event to inspect it; this calendar never edits data."}</p>
    </div>
  );
}
