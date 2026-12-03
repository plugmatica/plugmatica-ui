import {
  addDays,
  addHours,
  eachDayOfInterval,
  endOfWeek,
  isSameDay,
  setHours,
  startOfDay,
  startOfWeek,
} from "date-fns";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import { cn } from "../../../foundations/lib/cn";
import { DraggableEvent } from "./DraggableEvent";
import { DroppableDay } from "./DroppableDay";
import type { CalendarEvent } from "./types";
import { eventDaySegment, eventOverlapsDay } from "./eventInterval";
import { isRtlCalendarTarget } from "./visualDirection";

export interface TimeGridViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  view: "week" | "day";
  onEventClick?: (event: CalendarEvent) => void;
  onEventMove?: (event: CalendarEvent, newStart: Date, newEnd: Date) => void;
  onDateSelect?: (date: Date) => void;
  onSlotActivate?: (date: Date) => void;
  onDrillDown?: (date: Date) => void;
  renderEvent?: (event: CalendarEvent) => React.ReactNode;
  className?: string;
  enableDragAndDrop?: boolean;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hourHeight?: number;
}

export const TimeGridView = React.forwardRef<HTMLDivElement, TimeGridViewProps>(
  (
    {
      currentDate,
      events,
      view,
      onEventClick,
      onEventMove,
      onDateSelect,
      onSlotActivate,
      onDrillDown,
      renderEvent,
      className,
      enableDragAndDrop = true,
      firstDayOfWeek = 0,
      hourHeight = 60,
      ...props
    },
    ref,
  ) => {
    const { t, formatDate } = useUiI18n();
    if (!Number.isFinite(hourHeight) || hourHeight <= 0) {
      throw new RangeError(
        "TimeGridView hourHeight must be a positive number.",
      );
    }
    const pixelsPerMinute = hourHeight / 60;
    const daysToDisplay = React.useMemo(
      () =>
        view === "day"
          ? [startOfDay(currentDate)]
          : eachDayOfInterval({
              start: startOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }),
              end: endOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }),
            }),
      [currentDate, firstDayOfWeek, view],
    );
    const hours = React.useMemo(
      () => Array.from({ length: 24 }, (_, i) => i),
      [],
    );
    const firstSlot = startOfDay(currentDate).getTime();
    const [focusedSlot, setFocusedSlot] = React.useState(firstSlot);
    const slotRefs = React.useRef(new Map<number, HTMLButtonElement>());

    React.useEffect(() => setFocusedSlot(firstSlot), [firstSlot]);

    const visibleSlotKeys = React.useMemo(() => {
      const keys = new Set<number>();
      for (const day of daysToDisplay) {
        for (const hour of hours)
          keys.add(setHours(startOfDay(day), hour).getTime());
      }
      return keys;
    }, [daysToDisplay, hours]);

    const moveSlotFocus = React.useCallback(
      (candidate: Date) => {
        const key = candidate.getTime();
        if (visibleSlotKeys.has(key)) {
          setFocusedSlot(key);
          slotRefs.current.get(key)?.focus();
        }
      },
      [visibleSlotKeys],
    );

    const handleSlotKeyDown = React.useCallback(
      (slotDate: Date, event: React.KeyboardEvent<HTMLButtonElement>) => {
        let next: Date | null = null;
        const visualDayStep = isRtlCalendarTarget(event.currentTarget) ? -1 : 1;
        switch (event.key) {
          case "ArrowUp":
            next = new Date(slotDate.getTime() - 60 * 60 * 1000);
            break;
          case "ArrowDown":
            next = new Date(slotDate.getTime() + 60 * 60 * 1000);
            break;
          case "ArrowLeft":
            next = addDays(slotDate, -visualDayStep);
            break;
          case "ArrowRight":
            next = addDays(slotDate, visualDayStep);
            break;
          case "Home":
            next = startOfDay(slotDate);
            break;
          case "End":
            next = setHours(startOfDay(slotDate), 23);
            break;
          case " ":
            if (onSlotActivate) {
              event.preventDefault();
              onSlotActivate(slotDate);
            }
            return;
          default:
            return;
        }
        event.preventDefault();
        moveSlotFocus(next);
      },
      [moveSlotFocus, onSlotActivate],
    );

    return (
      <div
        ref={ref}
        className={cn("pm-calendar-time-grid-view", className)}
        data-view={view}
        style={
          {
            "--_pm-calendar-hour-height": `${hourHeight}px`,
          } as React.CSSProperties
        }
        {...props}
      >
        <div className="pm-calendar-time-header">
          <div className="pm-calendar-time-axis-header" />
          {daysToDisplay.map((day) => {
            const canOpenDay = Boolean(onDrillDown && view === "week");
            const isInteractive = canOpenDay || Boolean(onDateSelect);
            return (
              <div key={day.getTime()} className="pm-calendar-time-header-cell">
                {isInteractive ? (
                  <button
                    type="button"
                    className="pm-calendar-time-header-button"
                    aria-label={t(
                      canOpenDay ? "calendar.openDate" : "calendar.selectDate",
                      { date: formatDate(day, { dateStyle: "full" }) },
                    )}
                    onClick={() => {
                      if (canOpenDay) onDrillDown?.(day);
                      else onDateSelect?.(day);
                    }}
                  >
                    {formatDate(day, { weekday: "short", day: "numeric" })}
                  </button>
                ) : (
                  <span>
                    {formatDate(day, { weekday: "short", day: "numeric" })}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <div className="pm-calendar-time-body">
          <div className="pm-calendar-time-axis" aria-hidden="true">
            {hours.map((hour) => (
              <div key={hour} className="pm-calendar-time-label">
                {formatDate(setHours(startOfDay(currentDate), hour), {
                  hour: "numeric",
                })}
              </div>
            ))}
          </div>
          <div className="pm-calendar-time-columns">
            {daysToDisplay.map((day) => {
              const dayEvents = events
                .filter((event) => eventOverlapsDay(event, day))
                .sort((a, b) => a.start.getTime() - b.start.getTime());

              const groups: CalendarEvent[][] = [];
              let currentGroup: CalendarEvent[] = [];
              let groupEnd = 0;
              dayEvents.forEach((calendarEvent) => {
                if (currentGroup.length === 0) {
                  currentGroup.push(calendarEvent);
                  groupEnd = calendarEvent.end.getTime();
                } else if (calendarEvent.start.getTime() < groupEnd) {
                  currentGroup.push(calendarEvent);
                  groupEnd = Math.max(groupEnd, calendarEvent.end.getTime());
                } else {
                  groups.push(currentGroup);
                  currentGroup = [calendarEvent];
                  groupEnd = calendarEvent.end.getTime();
                }
              });
              if (currentGroup.length > 0) groups.push(currentGroup);

              const positionedEvents = groups.flatMap((group) => {
                const columns: CalendarEvent[][] = [];
                group.forEach((calendarEvent) => {
                  let placed = false;
                  for (const column of columns) {
                    const lastEvent = column[column.length - 1];
                    if (
                      lastEvent.end.getTime() <= calendarEvent.start.getTime()
                    ) {
                      column.push(calendarEvent);
                      placed = true;
                      break;
                    }
                  }
                  if (!placed) columns.push([calendarEvent]);
                });
                const numColumns = columns.length;
                return columns.flatMap((column, columnIndex) =>
                  column.map((calendarEvent) => ({
                    event: calendarEvent,
                    width: `${100 / numColumns}%`,
                    insetInlineStart: `${(100 / numColumns) * columnIndex}%`,
                  })),
                );
              });

              return (
                <div
                  key={day.getTime()}
                  className="pm-calendar-time-column"
                  data-testid="time-grid-day-column"
                >
                  {hours.map((hour) => {
                    const slotDate = setHours(startOfDay(day), hour);
                    const slotKey = slotDate.getTime();
                    const interactive = Boolean(onDateSelect || onSlotActivate);
                    return (
                      <DroppableDay
                        key={hour}
                        id={`slot-${slotKey}`}
                        date={slotDate}
                        data={{ type: "slot", granularity: "hour" }}
                        className="pm-calendar-time-slot"
                      >
                        {interactive ? (
                          <button
                            ref={(node) => {
                              if (node) slotRefs.current.set(slotKey, node);
                              else slotRefs.current.delete(slotKey);
                            }}
                            type="button"
                            className="pm-calendar-time-slot-action"
                            aria-label={t("calendar.selectDate", {
                              date: formatDate(slotDate, {
                                dateStyle: "full",
                                timeStyle: "short",
                              }),
                            })}
                            tabIndex={focusedSlot === slotKey ? 0 : -1}
                            onFocus={() => setFocusedSlot(slotKey)}
                            onClick={() => onDateSelect?.(slotDate)}
                            onDoubleClick={() => onSlotActivate?.(slotDate)}
                            onKeyDown={(event) =>
                              handleSlotKeyDown(slotDate, event)
                            }
                          />
                        ) : null}
                      </DroppableDay>
                    );
                  })}

                  <div className="pm-calendar-time-events">
                    {positionedEvents.map(
                      ({ event, width, insetInlineStart }) => {
                        const segment = eventDaySegment(event, day);
                        const startMinutes =
                          segment.start.getHours() * 60 +
                          segment.start.getMinutes();
                        const endMinutes = isSameDay(segment.end, day)
                          ? segment.end.getHours() * 60 +
                            segment.end.getMinutes()
                          : 1440;
                        const durationMinutes = endMinutes - startMinutes;
                        return (
                          <DraggableEvent
                            key={event.id}
                            event={event}
                            segmentDate={segment.start}
                            disabled={!enableDragAndDrop || !onEventMove}
                          >
                            <button
                              type="button"
                              className="pm-calendar-time-event"
                              style={{
                                top: `${startMinutes * pixelsPerMinute}px`,
                                height: `${Math.max(18, durationMinutes * pixelsPerMinute)}px`,
                                width,
                                insetInlineStart,
                              }}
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
                                const step = isRtlCalendarTarget(
                                  keyEvent.currentTarget,
                                )
                                  ? -1
                                  : 1;
                                const move =
                                  keyEvent.key === "ArrowLeft"
                                    ? (date: Date) => addDays(date, -step)
                                    : keyEvent.key === "ArrowRight"
                                      ? (date: Date) => addDays(date, step)
                                      : keyEvent.key === "ArrowUp"
                                        ? (date: Date) => addHours(date, -1)
                                        : keyEvent.key === "ArrowDown"
                                          ? (date: Date) => addHours(date, 1)
                                          : null;
                                if (!move) return;
                                keyEvent.preventDefault();
                                keyEvent.stopPropagation();
                                onEventMove(
                                  event,
                                  move(event.start),
                                  move(event.end),
                                );
                              }}
                            >
                              {renderEvent ? renderEvent(event) : event.title}
                            </button>
                          </DraggableEvent>
                        );
                      },
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  },
);

TimeGridView.displayName = "TimeGridView";
