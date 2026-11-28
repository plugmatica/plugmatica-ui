import * as React from "react";
import { startOfWeek, endOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../button/Button";
import type { CalendarView } from "./types";

export interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onNavigate?: (action: "prev" | "next" | "today") => void;
  onViewChange?: (view: CalendarView) => void;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export const CalendarHeader = React.forwardRef<
  HTMLDivElement,
  CalendarHeaderProps
>(
  (
    {
      currentDate,
      view,
      onNavigate,
      onViewChange,
      firstDayOfWeek = 0,
      className,
    },
    ref,
  ) => {
    const { t, formatDate } = useUiI18n();
    const title =
      view === "week"
        ? `${formatDate(startOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }), { dateStyle: "medium" })} – ${formatDate(endOfWeek(currentDate, { weekStartsOn: firstDayOfWeek }), { dateStyle: "medium" })}`
        : formatDate(
            currentDate,
            view === "day"
              ? { dateStyle: "long" }
              : { month: "long", year: "numeric" },
          );
    return (
      <div ref={ref} className={cn("pm-calendar-header", className)}>
        <div className="pm-calendar-header-nav">
          <ButtonPrimitive
            variant="outlined"
            size="sm"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("prev")}
            aria-label={t("actions.previous")}
            leading={<ChevronLeft aria-hidden="true" />}
          />
          <ButtonPrimitive
            variant="outlined"
            size="sm"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("today")}
          >
            {t("calendar.today")}
          </ButtonPrimitive>
          <ButtonPrimitive
            variant="outlined"
            size="sm"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("next")}
            aria-label={t("actions.next")}
            leading={<ChevronRight aria-hidden="true" />}
          />
        </div>
        <div className="pm-calendar-header-title" aria-live="polite">
          {title}
        </div>
        <div className="pm-calendar-header-views">
          {(["month", "week", "day", "agenda"] as const).map((item) => {
            const label =
              item === "month"
                ? t("calendar.month")
                : item === "week"
                  ? t("calendar.week")
                  : item === "day"
                    ? t("calendar.day")
                    : t("calendar.agenda");
            return (
              <ButtonPrimitive
                key={item}
                size="sm"
                variant={view === item ? "solid" : "outlined"}
                color={view === item ? "primary" : "default"}
                aria-pressed={view === item}
                disabled={!onViewChange}
                onClick={() => onViewChange?.(item)}
              >
                {label}
              </ButtonPrimitive>
            );
          })}
        </div>
      </div>
    );
  },
);
CalendarHeader.displayName = "CalendarHeader";
