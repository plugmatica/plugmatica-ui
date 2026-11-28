import * as React from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  subDays,
  subMonths,
  subWeeks,
  differenceInCalendarDays,
} from "date-fns";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from "@dnd-kit/core";
import { cn } from "../../../foundations/lib/cn";
import { MonthView } from "./MonthView";
import { TimeGridView } from "./TimeGridView";
import { AgendaView } from "./AgendaView";
import { CalendarHeader } from "./CalendarHeader";
import type { CalendarProps, CalendarView, CalendarEvent } from "./types";

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      className,
      date,
      view,
      events,
      onDateChange,
      onViewChange,
      onEventClick,
      onEventMove,
      onDateSelect,
      onSlotActivate,
      renderEvent,
      hideHeader = false,
      firstDayOfWeek = 0,
      hourHeight = 60,
      style,
      ...props
    },
    ref,
  ) => {
    if (!Number.isFinite(hourHeight) || hourHeight <= 0) {
      throw new RangeError("Calendar hourHeight must be a positive number.");
    }

    const calendarStyle: React.CSSProperties & {
      "--_pm-calendar-hour-height": string;
    } = {
      ...style,
      "--_pm-calendar-hour-height": `${hourHeight}px`,
    };

    const sensors = useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 4, // Reduced distance for easier activation
        },
      }),
    );

    const handleNavigate = (action: "prev" | "next" | "today") => {
      if (!onDateChange) return;

      if (action === "today") {
        onDateChange(new Date());
        return;
      }

      let newDate = date;
      if (view === "month" || view === "agenda") {
        newDate = action === "next" ? addMonths(date, 1) : subMonths(date, 1);
      } else if (view === "week") {
        newDate = action === "next" ? addWeeks(date, 1) : subWeeks(date, 1);
      } else {
        // day
        newDate = action === "next" ? addDays(date, 1) : subDays(date, 1);
      }

      onDateChange(newDate);
    };

    const handleViewChange = (newView: CalendarView) => {
      if (onViewChange) {
        onViewChange(newView);
      }
    };

    const handleDrillDown = (date: Date) => {
      if (onDateChange) {
        onDateChange(date);
      }
      if (onViewChange) {
        onViewChange("day");
      }
    };

    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;

      if (
        over &&
        active.data.current?.type === "event" &&
        (over.data.current?.type === "day" ||
          over.data.current?.type === "slot")
      ) {
        const calendarEvent = active.data.current.event as CalendarEvent;
        const newDate = over.data.current.date as Date;
        const granularity = over.data.current.granularity as string | undefined;
        const sourceDate =
          (active.data.current.segmentDate as Date | undefined) ??
          calendarEvent.start;

        if (onEventMove) {
          if (granularity === "hour") {
            // Calculate duration to preserve it
            const duration =
              calendarEvent.end.getTime() - calendarEvent.start.getTime();

            // Use newDate as the new start (includes hour)
            const newStart = new Date(
              calendarEvent.start.getTime() +
                newDate.getTime() -
                sourceDate.getTime(),
            );
            const newEnd = new Date(newStart.getTime() + duration);

            onEventMove(calendarEvent, newStart, newEnd);
          } else {
            // Day granularity (Month view) - preserve original time
            const daysDiff = differenceInCalendarDays(newDate, sourceDate);
            const newStart = addDays(calendarEvent.start, daysDiff);
            const newEnd = addDays(calendarEvent.end, daysDiff);
            onEventMove(calendarEvent, newStart, newEnd);
          }
        }
      }
    };

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragEnd={handleDragEnd}
      >
        <div
          ref={ref}
          data-testid="pm-calendar"
          className={cn("pm-calendar", className)}
          style={calendarStyle}
          {...props}
        >
          {!hideHeader && (
            <CalendarHeader
              currentDate={date}
              view={view}
              onNavigate={onDateChange ? handleNavigate : undefined}
              firstDayOfWeek={firstDayOfWeek}
              onViewChange={onViewChange ? handleViewChange : undefined}
            />
          )}

          <div className="pm-calendar-body">
            {view === "month" && (
              <MonthView
                currentDate={date}
                events={events}
                onEventClick={onEventClick}
                onEventMove={onEventMove}
                onDateSelect={onDateSelect}
                onSlotActivate={onSlotActivate}
                onNavigateDate={onDateChange}
                onDrillDown={
                  onDateChange && onViewChange ? handleDrillDown : undefined
                }
                renderEvent={renderEvent}
                firstDayOfWeek={firstDayOfWeek}
              />
            )}
            {(view === "week" || view === "day") && (
              <TimeGridView
                currentDate={date}
                events={events}
                view={view}
                onEventClick={onEventClick}
                onEventMove={onEventMove}
                onDateSelect={onDateSelect}
                onSlotActivate={onSlotActivate}
                onDrillDown={
                  onDateChange && onViewChange ? handleDrillDown : undefined
                }
                renderEvent={renderEvent}
                firstDayOfWeek={firstDayOfWeek}
                hourHeight={hourHeight}
              />
            )}
            {view === "agenda" && (
              <AgendaView
                currentDate={date}
                events={events}
                onEventClick={onEventClick}
                renderEvent={renderEvent}
              />
            )}
          </div>
        </div>
      </DndContext>
    );
  },
);

Calendar.displayName = "Calendar";
