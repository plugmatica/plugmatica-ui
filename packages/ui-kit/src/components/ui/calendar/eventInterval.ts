import { addDays, startOfDay } from "date-fns";
import type { CalendarEvent } from "./types";

/** Event intervals have an exclusive end; midnight must not add another day. */
export function eventOverlapsDay(event: CalendarEvent, day: Date) {
  return (
    event.start < addDays(startOfDay(day), 1) && event.end > startOfDay(day)
  );
}

export function eventDaySegment(event: CalendarEvent, day: Date) {
  return {
    start: new Date(Math.max(event.start.getTime(), startOfDay(day).getTime())),
    end: new Date(
      Math.min(event.end.getTime(), addDays(startOfDay(day), 1).getTime()),
    ),
  };
}
