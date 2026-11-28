import { isSameDay, isSameMonth, startOfMonth } from "date-fns";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import { cn } from "../../../foundations/lib/cn";
import { DraggableEvent } from "./DraggableEvent";
import { DroppableDay } from "./DroppableDay";
import { CalendarEvent } from "./types";

export interface AgendaViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  renderEvent?: (event: CalendarEvent) => React.ReactNode;
  className?: string;
  enableDragAndDrop?: boolean;
}

export const AgendaView = React.forwardRef<HTMLDivElement, AgendaViewProps>(
  (
    {
      currentDate,
      events,
      onEventClick,
      renderEvent,
      className,
      enableDragAndDrop = false,
      ...props
    },
    ref,
  ) => {
    const { t, formatDate } = useUiI18n();
    const monthStart = startOfMonth(currentDate);

    // Filter events for the current month
    const filteredEvents = events.filter((event) =>
      isSameMonth(event.start, monthStart),
    );

    if (filteredEvents.length === 0) {
      return (
        <div
          ref={ref}
          className={cn("pm-calendar-agenda-empty", className)}
          {...props}
        >
          {t("calendar.noEvents", {
            month: formatDate(currentDate, { month: "long", year: "numeric" }),
          })}
        </div>
      );
    }

    // Sort events chronologically
    const sortedEvents = [...filteredEvents].sort(
      (a, b) => a.start.getTime() - b.start.getTime(),
    );

    // Group events by day
    const groups: { date: Date; events: CalendarEvent[] }[] = [];
    sortedEvents.forEach((event) => {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && isSameDay(lastGroup.date, event.start)) {
        lastGroup.events.push(event);
      } else {
        groups.push({
          date: event.start,
          events: [event],
        });
      }
    });

    return (
      <div
        ref={ref}
        className={cn("pm-calendar-agenda-view", className)}
        {...props}
      >
        {groups.map((group, i) => (
          <DroppableDay
            key={i}
            id={`agenda-day-${group.date.getTime()}`}
            date={group.date}
            className="pm-calendar-agenda-day"
          >
            <div className="pm-calendar-agenda-day-header">
              {formatDate(group.date, {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </div>
            <div className="pm-calendar-agenda-events">
              {group.events.map((event) => (
                <DraggableEvent
                  key={event.id}
                  event={event}
                  disabled={!enableDragAndDrop}
                >
                  <button
                    type="button"
                    className="pm-calendar-agenda-event"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick?.(event);
                    }}
                  >
                    <div className="pm-calendar-agenda-time">
                      {formatDate(event.start, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      -{" "}
                      {formatDate(event.end, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="pm-calendar-agenda-title">
                      {renderEvent ? renderEvent(event) : event.title}
                    </div>
                  </button>
                </DraggableEvent>
              ))}
            </div>
          </DroppableDay>
        ))}
      </div>
    );
  },
);

AgendaView.displayName = "AgendaView";
