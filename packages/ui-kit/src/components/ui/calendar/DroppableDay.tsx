import { useDroppable } from "@dnd-kit/core";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export interface DroppableDayProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "id"
> {
  /** Stable drag/drop identity; this is not emitted as a DOM id. */
  id: string;
  date: Date;
  children: React.ReactNode;
  data?: Record<string, unknown>;
}

export const DroppableDay = React.forwardRef<HTMLDivElement, DroppableDayProps>(
  ({ id, date, children, className, data = {}, ...props }, forwardedRef) => {
    const { isOver, setNodeRef } = useDroppable({
      id,
      data: {
        type: "day",
        date,
        ...data,
      },
    });

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        setNodeRef(node);
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) {
          (
            forwardedRef as React.MutableRefObject<HTMLDivElement | null>
          ).current = node;
        }
      },
      [forwardedRef, setNodeRef],
    );

    return (
      <div
        ref={setRefs}
        className={cn(
          "pm-calendar-droppable-day",
          isOver && "pm-calendar-day-is-over",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

DroppableDay.displayName = "DroppableDay";
