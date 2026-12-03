import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameMonth,
  isToday,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import { cn } from "../../../foundations/lib/cn";
import { DraggableEvent } from "./DraggableEvent";
import { DroppableDay } from "./DroppableDay";
import type { CalendarEvent } from "./types";
import { eventOverlapsDay } from "./eventInterval";
import { isRtlCalendarTarget } from "./visualDirection";

export interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onEventMove?: (event: CalendarEvent, newStart: Date, newEnd: Date) => void;
  onDateSelect?: (date: Date) => void;
  onSlotActivate?: (date: Date) => void;
  onDrillDown?: (date: Date) => void;
  onNavigateDate?: (date: Date) => void;
  renderEvent?: (event: CalendarEvent) => React.ReactNode;
  className?: string;
  enableDragAndDrop?: boolean;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export const MonthView = React.forwardRef<HTMLDivElement, MonthViewProps>(
  (
    {
      currentDate,
      events,
      onEventClick,
      onEventMove,
      onDateSelect,
      onSlotActivate,
      onDrillDown,
      onNavigateDate,
      renderEvent,
      className,
      enableDragAndDrop = true,
      firstDayOfWeek = 0,
      ...props
    },
    ref,
  ) => {
    const { t, formatDate } = useUiI18n();
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek });

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const weeks = React.useMemo(
      () =>
        Array.from({ length: Math.ceil(days.length / 7) }, (_, index) =>
          days.slice(index * 7, index * 7 + 7),
        ),
      [days],
    );
    const weekDays = eachDayOfInterval({
      start: startOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }),
      end: endOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }),
    });

    const currentDayKey = startOfDay(currentDate).getTime();
    const [focusedKey, setFocusedKey] = React.useState(currentDayKey);
    const focusRequested = React.useRef(false);
    const cellRefs = React.useRef(new Map<number, HTMLDivElement>());

    React.useEffect(() => {
      if (!focusRequested.current) setFocusedKey(currentDayKey);
    }, [currentDayKey]);

    React.useEffect(() => {
      if (!focusRequested.current) return;
      const cell = cellRefs.current.get(focusedKey);
      if (cell) {
        focusRequested.current = false;
        cell.focus();
      }
    }, [focusedKey, currentDayKey]);

    const moveFocus = React.useCallback(
      (next: Date) => {
        const nextKey = startOfDay(next).getTime();
        const cell = cellRefs.current.get(nextKey);
        if (!cell && !onNavigateDate) return;
        focusRequested.current = true;
        setFocusedKey(nextKey);
        if (cell) {
          focusRequested.current = false;
          cell.focus();
        }
        if (!isSameMonth(next, currentDate)) {
          onNavigateDate?.(next);
        }
      },
      [currentDate, onNavigateDate],
    );

    const handleDayKeyDown = React.useCallback(
      (day: Date, event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        let next: Date | null = null;
        const visualDayStep = isRtlCalendarTarget(event.currentTarget) ? -1 : 1;
        switch (event.key) {
          case "ArrowLeft":
            next = addDays(day, -visualDayStep);
            break;
          case "ArrowRight":
            next = addDays(day, visualDayStep);
            break;
          case "ArrowUp":
            next = addDays(day, -7);
            break;
          case "ArrowDown":
            next = addDays(day, 7);
            break;
          case "Home":
            next = startOfWeek(day, { weekStartsOn: firstDayOfWeek });
            break;
          case "End":
            next = endOfWeek(day, { weekStartsOn: firstDayOfWeek });
            break;
          case "PageUp":
            next = subMonths(day, 1);
            break;
          case "PageDown":
            next = addMonths(day, 1);
            break;
          case "Enter":
            event.preventDefault();
            onDateSelect?.(day);
            return;
          case " ":
            event.preventDefault();
            if (onSlotActivate) onSlotActivate(day);
            else onDateSelect?.(day);
            return;
          default:
            return;
        }
        event.preventDefault();
        moveFocus(next);
      },
      [firstDayOfWeek, moveFocus, onDateSelect, onSlotActivate],
    );

    return (
      <div
        ref={ref}
        className={cn("pm-calendar-month-view", className)}
        {...props}
      >
        <div
          className="pm-calendar-grid-shell"
          role="grid"
          aria-label={formatDate(currentDate, {
            month: "long",
            year: "numeric",
          })}
        >
          <div className="pm-calendar-header-row" role="row">
            {weekDays.map((day) => (
              <div
                key={day.getDay()}
                className="pm-calendar-header-cell"
                role="columnheader"
                aria-label={formatDate(day, { weekday: "long" })}
              >
                {formatDate(day, { weekday: "short" })}
              </div>
            ))}
          </div>
          <div className="pm-calendar-grid" role="rowgroup">
            {weeks.map((week, weekIndex) => (
              <div
                key={`week-${weekIndex}`}
                role="row"
                className="pm-calendar-week-row"
              >
                {week.map((day) => {
                  const dayEvents = events.filter((event) =>
                    eventOverlapsDay(event, day),
                  );
                  const dayKey = day.getTime();
                  const isFocused = dayKey === focusedKey;

                  return (
                    <DroppableDay
                      key={dayKey}
                      ref={(node) => {
                        if (node) cellRefs.current.set(dayKey, node);
                        else cellRefs.current.delete(dayKey);
                      }}
                      id={`day-${dayKey}`}
                      date={day}
                      className={cn(
                        "pm-calendar-day-cell",
                        !isSameMonth(day, monthStart) &&
                          "pm-calendar-day-outside",
                      )}
                      role="gridcell"
                      aria-label={formatDate(day, { dateStyle: "full" })}
                      aria-current={isToday(day) ? "date" : undefined}
                      tabIndex={isFocused ? 0 : -1}
                      data-focused={isFocused || undefined}
                      onFocus={(event) => {
                        if (event.target === event.currentTarget)
                          setFocusedKey(dayKey);
                      }}
                      onClick={() => onDateSelect?.(day)}
                      onDoubleClick={(event) => {
                        if (!(event.target as HTMLElement).closest("button"))
                          onSlotActivate?.(day);
                      }}
                      onKeyDown={(event) => handleDayKeyDown(day, event)}
                    >
                      <div className="pm-calendar-day-content">
                        {onDrillDown ? (
                          <button
                            type="button"
                            className="pm-calendar-day-number pm-calendar-day-drilldown"
                            aria-label={t("calendar.openDate", {
                              date: formatDate(day, { dateStyle: "full" }),
                            })}
                            onClick={(event) => {
                              event.stopPropagation();
                              onDrillDown(day);
                            }}
                          >
                            {formatDate(day, { day: "numeric" })}
                          </button>
                        ) : (
                          <span className="pm-calendar-day-number">
                            {formatDate(day, { day: "numeric" })}
                          </span>
                        )}
                        <div className="pm-calendar-day-events">
                          {dayEvents.map((event) => (
                            <DraggableEvent
                              key={event.id}
                              event={event}
                              segmentDate={day}
                              disabled={!enableDragAndDrop || !onEventMove}
                            >
                              <button
                                type="button"
                                className="pm-calendar-event"
                                aria-keyshortcuts={
                                  onEventMove
                                    ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown"
                                    : undefined
                                }
                                onClick={(clickEvent) => {
                                  clickEvent.stopPropagation();
                                  onEventClick?.(event);
                                }}
                                onKeyDown={(keyEvent) => {
                                  if (!onEventMove || !keyEvent.altKey) return;
                                  const visualDayStep = isRtlCalendarTarget(
                                    keyEvent.currentTarget,
                                  )
                                    ? -1
                                    : 1;
                                  const dayDelta =
                                    keyEvent.key === "ArrowLeft"
                                      ? -visualDayStep
                                      : keyEvent.key === "ArrowRight"
                                        ? visualDayStep
                                        : keyEvent.key === "ArrowUp"
                                          ? -7
                                          : keyEvent.key === "ArrowDown"
                                            ? 7
                                            : 0;
                                  if (dayDelta === 0) return;
                                  keyEvent.preventDefault();
                                  keyEvent.stopPropagation();
                                  onEventMove(
                                    event,
                                    addDays(event.start, dayDelta),
                                    addDays(event.end, dayDelta),
                                  );
                                }}
                              >
                                {renderEvent ? renderEvent(event) : event.title}
                              </button>
                            </DraggableEvent>
                          ))}
                        </div>
                      </div>
                    </DroppableDay>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

MonthView.displayName = "MonthView";
