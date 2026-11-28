import type { ReactNode } from "react";

export type CalendarView = "month" | "week" | "day" | "agenda";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  color?: string;
  [key: string]: unknown;
}

export interface CalendarProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  /** Additional CSS class names applied to the calendar root. */
  className?: string;
  /** Active date used to anchor the visible calendar range. */
  date: Date;
  /** Currently selected calendar view. */
  view: CalendarView;
  /** Events rendered by the calendar or timeline. */
  events: CalendarEvent[];
  /** Called when calendar navigation changes the active date. */
  onDateChange?: (date: Date) => void;
  /** Called when the user changes the calendar view. */
  onViewChange?: (view: CalendarView) => void;
  /** Called when the user activates a calendar event. */
  onEventClick?: (event: CalendarEvent) => void;
  /** Called after an event is moved to a different time range. */
  onEventMove?: (event: CalendarEvent, newStart: Date, newEnd: Date) => void;
  /** Selects/focuses a calendar date or time slot. */
  onDateSelect?: (date: Date) => void;
  /**
   * Activates the owner action for a date/time slot (for example, create an
   * event). Pointer double-click is supported as a convenience, while keyboard
   * users can activate the same operation with Space on a focused slot.
   */
  onSlotActivate?: (date: Date) => void;
  /** Custom renderer used for calendar event content. */
  renderEvent?: (event: CalendarEvent) => ReactNode;
  /** Hides the built-in calendar header and navigation controls when true. */
  hideHeader?: boolean;
  /** Day index used as the first column in calendar-based views. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Pixel height of one hour in week/day grids. Event geometry scales with the
   * same value, so density can change without CSS/positioning drift.
   * @defaultValue 60
   */
  hourHeight?: number;
}
