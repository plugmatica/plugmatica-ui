import * as React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "../../../foundations/lib/cn";
import type { CalendarEvent } from "./types";

export interface DraggableEventProps {
  event: CalendarEvent;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  segmentDate?: Date;
}

export const DraggableEvent = ({
  event,
  children,
  className,
  disabled = false,
  segmentDate,
}: DraggableEventProps) => {
  const { listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `event-${event.id}-${segmentDate?.getTime() ?? "start"}`,
    data: {
      type: "event",
      event,
      segmentDate,
    },
    disabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("pm-calendar-draggable-event", className)}
      data-dragging={isDragging || undefined}
      onPointerDown={(event) => listeners?.onPointerDown?.(event)}
    >
      {children}
    </div>
  );
};
