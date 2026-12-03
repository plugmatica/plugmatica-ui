import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { resolveElementDirection } from "../../../foundations/lib/resolveDirection";
import { useUiI18n } from "../../../i18n";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";
import { ButtonPrimitive } from "../button/Button";
import { TimePicker, validateMinuteStep } from "../time-picker";

export type DatePickerFirstDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

interface CalendarPickerProps {
  value?: Date;
  selectedDates?: readonly Date[];
  viewDate?: Date;
  onViewDateChange?: (date: Date) => void;
  onSelect?: (date: Date) => void;
  className?: string;
  firstDayOfWeek?: DatePickerFirstDayOfWeek;
  initialFocus?: boolean;
}

const CalendarPicker = ({
  value,
  selectedDates,
  viewDate: viewDateProp,
  onViewDateChange,
  onSelect,
  className,
  firstDayOfWeek = 0,
  initialFocus = true,
}: CalendarPickerProps) => {
  const { t, formatDate } = useUiI18n();
  const initialDate = value ?? viewDateProp ?? new Date();
  const [internalViewDate, setInternalViewDate] = React.useState(initialDate);
  const viewDate = viewDateProp ?? internalViewDate;
  const [focusedDate, setFocusedDate] = React.useState(initialDate);
  const dayRefs = React.useRef(new Map<number, HTMLButtonElement>());
  const focusRequested = React.useRef(false);

  const setViewDate = React.useCallback(
    (next: Date) => {
      if (viewDateProp === undefined) setInternalViewDate(next);
      onViewDateChange?.(next);
    },
    [onViewDateChange, viewDateProp],
  );

  React.useEffect(() => {
    if (!value) return;
    if (viewDateProp === undefined) setInternalViewDate(value);
    setFocusedDate(value);
  }, [value, viewDateProp]);

  React.useEffect(() => {
    if (isSameMonth(focusedDate, viewDate)) return;
    const preferred =
      value && isSameMonth(value, viewDate) ? value : startOfMonth(viewDate);
    setFocusedDate(startOfDay(preferred));
  }, [focusedDate, value, viewDate]);

  const days = React.useMemo(() => {
    const start = startOfWeek(startOfMonth(viewDate), {
      weekStartsOn: firstDayOfWeek,
    });
    const end = endOfWeek(endOfMonth(viewDate), {
      weekStartsOn: firstDayOfWeek,
    });
    return eachDayOfInterval({ start, end });
  }, [firstDayOfWeek, viewDate]);

  const weeks = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(days.length / 7) }, (_, index) =>
        days.slice(index * 7, index * 7 + 7),
      ),
    [days],
  );
  const weekDays = React.useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        addDays(startOfWeek(viewDate, { weekStartsOn: firstDayOfWeek }), index),
      ),
    [firstDayOfWeek, viewDate],
  );

  const focusDate = React.useCallback(
    (next: Date) => {
      const normalized = startOfDay(next);
      const key = normalized.getTime();
      focusRequested.current = true;
      setFocusedDate(normalized);
      if (!isSameMonth(normalized, viewDate)) setViewDate(normalized);
      const existing = dayRefs.current.get(key);
      if (existing) {
        focusRequested.current = false;
        existing.focus();
      }
    },
    [setViewDate, viewDate],
  );

  React.useEffect(() => {
    if (!focusRequested.current) return;
    const target = dayRefs.current.get(startOfDay(focusedDate).getTime());
    if (target) {
      focusRequested.current = false;
      target.focus();
    }
  }, [focusedDate, viewDate]);

  const navigateMonth = (direction: -1 | 1) => {
    const next =
      direction < 0 ? subMonths(viewDate, 1) : addMonths(viewDate, 1);
    focusDate(next);
  };

  const handleDayKeyDown = (
    day: Date,
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    let next: Date | undefined;
    // Follow the visual weekday order. In RTL the grid's next day is on the left.
    const isRtl = resolveElementDirection(event.currentTarget) === "rtl";
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(day, isRtl ? 1 : -1);
        break;
      case "ArrowRight":
        next = addDays(day, isRtl ? -1 : 1);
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
      case " ":
        event.preventDefault();
        onSelect?.(day);
        return;
      default:
        return;
    }

    event.preventDefault();
    focusDate(next);
  };

  const focusedKey = startOfDay(focusedDate).getTime();
  const normalizedRange = React.useMemo(() => {
    if (!selectedDates || selectedDates.length < 2) return null;
    const first = startOfDay(selectedDates[0]);
    const second = startOfDay(selectedDates[1]);
    return first <= second
      ? { start: first, end: second }
      : { start: second, end: first };
  }, [selectedDates]);

  return (
    <div className={cn("pm-date-calendar", className)}>
      <div className="pm-date-calendar-header">
        <ButtonPrimitive
          variant="text"
          size="sm"
          onClick={() => navigateMonth(-1)}
          aria-label={t("date.previousMonth")}
          leading={<ChevronLeft />}
        />
        <div className="pm-date-calendar-title" aria-live="polite">
          {formatDate(viewDate, { month: "long", year: "numeric" })}
        </div>
        <ButtonPrimitive
          variant="text"
          size="sm"
          onClick={() => navigateMonth(1)}
          aria-label={t("date.nextMonth")}
          leading={<ChevronRight />}
        />
      </div>
      <div
        className="pm-date-calendar-grid"
        role="grid"
        aria-label={formatDate(viewDate, { month: "long", year: "numeric" })}
      >
        <div className="pm-date-calendar-header-row" role="row">
          {weekDays.map((day) => (
            <div
              key={day.getDay()}
              className="pm-date-calendar-day-header"
              role="columnheader"
              aria-label={formatDate(day, { weekday: "long" })}
            >
              {formatDate(day, { weekday: "short" })}
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div
            key={week[0]?.toISOString()}
            className="pm-date-calendar-week"
            role="row"
          >
            {week.map((day, dayIndex) => {
              const normalizedDay = startOfDay(day);
              const isRangeStart = Boolean(
                normalizedRange &&
                  isSameDay(normalizedDay, normalizedRange.start),
              );
              const isRangeEnd = Boolean(
                normalizedRange &&
                  isSameDay(normalizedDay, normalizedRange.end),
              );
              const isInRange = Boolean(
                normalizedRange &&
                  isWithinInterval(normalizedDay, normalizedRange),
              );
              const isSelected = Boolean(
                (value && isSameDay(day, value)) ||
                  selectedDates?.some((selected) => isSameDay(day, selected)),
              );
              const isOutside = !isSameMonth(day, viewDate);
              const dayKey = normalizedDay.getTime();
              const isFocused = focusedKey === dayKey;
              return (
                <div
                  key={day.toISOString()}
                  role="gridcell"
                  className="pm-date-calendar-cell"
                  data-in-range={isInRange || undefined}
                  data-range-start={isRangeStart || undefined}
                  data-range-end={isRangeEnd || undefined}
                  data-range-week-start={
                    isInRange && dayIndex === 0 ? true : undefined
                  }
                  data-range-week-end={
                    isInRange && dayIndex === 6 ? true : undefined
                  }
                >
                  <button
                    ref={(element) => {
                      if (element) dayRefs.current.set(dayKey, element);
                      else dayRefs.current.delete(dayKey);
                    }}
                    type="button"
                    className="pm-date-calendar-day"
                    data-selected={isSelected || undefined}
                    data-outside={isOutside || undefined}
                    data-today={isToday(day) || undefined}
                    aria-label={formatDate(day, { dateStyle: "full" })}
                    aria-pressed={isSelected}
                    aria-current={isToday(day) ? "date" : undefined}
                    tabIndex={isFocused ? 0 : -1}
                    autoFocus={initialFocus && isFocused}
                    onFocus={() => setFocusedDate(day)}
                    onKeyDown={(event) => handleDayKeyDown(day, event)}
                    onClick={() => onSelect?.(day)}
                  >
                    {formatDate(day, { day: "numeric" })}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Calendar content lives in a portal, so capture direction from its trigger. */
function usePickerTriggerDirection(
  forwardedRef: React.ForwardedRef<HTMLButtonElement>,
) {
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  React.useImperativeHandle(forwardedRef, () => triggerRef.current!);
  const [popupDirection, setPopupDirection] = React.useState<"ltr" | "rtl">(
    "ltr",
  );
  const captureDirection = React.useCallback(() => {
    setPopupDirection(
      triggerRef.current &&
        resolveElementDirection(triggerRef.current) === "rtl"
        ? "rtl"
        : "ltr",
    );
  }, []);
  return { triggerRef, popupDirection, captureDirection };
}

export interface DatePickerProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "defaultValue" | "onChange" | "value"
  > {
  /** Additional CSS class names applied to the date picker root. */
  className?: string;
  /** Disables interaction with the date picker when true. */
  disabled?: boolean;
  /** Controlled selected date. */
  value?: Date;
  /** Initial selected date used when the date picker is uncontrolled. */
  defaultValue?: Date;
  /** Called when the selected date changes. */
  onValueChange?: (date: Date) => void;
  /** Placeholder text shown when the date picker has no selected value. */
  placeholder?: string;
  /** Show a clear action for a controlled picker. The owner must reset value. */
  onClear?: () => void;
  /** Accessible label for the optional clear action. */
  clearLabel?: string;
  /** Day index used as the first column in calendar-based views. */
  firstDayOfWeek?: DatePickerFirstDayOfWeek;
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (forwardedProps, ref) => {
    const { t, formatDate } = useUiI18n();
    const { triggerRef, popupDirection, captureDirection } =
      usePickerTriggerDirection(ref);
    const {
      className,
      value: valueProp,
      defaultValue,
      onValueChange,
      onClear,
      clearLabel = t("actions.clear"),
      placeholder = t("date.pick"),
      disabled = false,
      firstDayOfWeek = 0,
      ...triggerProps
    } = forwardedProps;
    const [date, setDate] = useControllableState({
      value: valueProp,
      controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
      defaultValue,
      onChange: onValueChange,
    });

    const [isOpen, setIsOpen] = React.useState(false);
    React.useEffect(() => {
      if (disabled) setIsOpen(false);
    }, [disabled]);

    return (
      <div
        className={cn("pm-date-picker", className)}
        data-clearable={onClear ? "" : undefined}
      >
        <Popover
          open={isOpen}
          onOpenChange={(open) => {
            if (!disabled) {
              if (open) captureDirection();
              setIsOpen(open);
            }
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              className="pm-date-picker-trigger"
              disabled={disabled}
              {...triggerProps}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
            >
              {date ? (
                <span className="pm-date-picker-value">
                  {formatDate(date, { dateStyle: "long" })}
                </span>
              ) : (
                <span className="pm-date-picker-placeholder">
                  {placeholder}
                </span>
              )}
              <CalendarIcon
                className="pm-date-picker-icon"
                aria-hidden="true"
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="pm-date-picker-content"
            dir={popupDirection}
            align="start"
            role="dialog"
            aria-label={t("date.calendar")}
            onOpenAutoFocus={(event) => event.preventDefault()}
          >
            <CalendarPicker
              value={date}
              firstDayOfWeek={firstDayOfWeek}
              onSelect={(nextDate) => {
                setDate(nextDate);
                setIsOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        {onClear ? (
          <ButtonPrimitive
            variant="text"
            size="sm"
            aria-label={clearLabel}
            disabled={disabled || !date}
            onClick={onClear}
          >
            {clearLabel}
          </ButtonPrimitive>
        ) : null}
      </div>
    );
  },
);

DatePicker.displayName = "DatePicker";

export interface RangePickerProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "defaultValue" | "onChange" | "value"
  > {
  /** Additional CSS class names applied to the date-range picker root. */
  className?: string;
  /** Disables interaction with the date-range picker when true. */
  disabled?: boolean;
  /** Controlled selected date range. */
  value?: [Date, Date];
  /** Initial selected date range used when the date-range picker is uncontrolled. */
  defaultValue?: [Date, Date];
  /** Called when the selected date range changes. */
  onValueChange?: (range: [Date, Date]) => void;
  /** Placeholder text shown when the date-range picker has no selected value. */
  placeholder?: [string, string];
  /** Day index used as the first column in calendar-based views. */
  firstDayOfWeek?: DatePickerFirstDayOfWeek;
}

export const RangePicker = React.forwardRef<
  HTMLButtonElement,
  RangePickerProps
>((forwardedProps, ref) => {
  const { t, formatDate } = useUiI18n();
  const { triggerRef, popupDirection, captureDirection } =
    usePickerTriggerDirection(ref);
  const {
    className,
    value: valueProp,
    defaultValue,
    onValueChange,
    placeholder = [t("date.start"), t("date.end")],
    disabled = false,
    firstDayOfWeek = 0,
    ...triggerProps
  } = forwardedProps;
  const [range, setRange] = useControllableState({
    value: valueProp,
    controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
    defaultValue,
    onChange: onValueChange,
  });

  const [isOpen, setIsOpen] = React.useState(false);
  const resolveInitialLeftView = React.useCallback(
    () => startOfMonth(range?.[0] ?? range?.[1] ?? new Date()),
    [range],
  );
  const [leftViewDate, setLeftViewDate] = React.useState(
    resolveInitialLeftView,
  );
  const [selectionAnchor, setSelectionAnchor] = React.useState<Date>();
  const rightViewDate = React.useMemo(
    () => addMonths(leftViewDate, 1),
    [leftViewDate],
  );

  const visibleSelection = React.useMemo<readonly Date[] | undefined>(
    () => (selectionAnchor ? [selectionAnchor] : range),
    [range, selectionAnchor],
  );

  const handleRangeSelect = React.useCallback(
    (date: Date) => {
      const next = startOfDay(date);

      if (!selectionAnchor) {
        setSelectionAnchor(next);
        return;
      }

      const anchor = startOfDay(selectionAnchor);
      const nextRange: [Date, Date] =
        anchor <= next ? [anchor, next] : [next, anchor];

      setRange(nextRange);
      setSelectionAnchor(undefined);
    },
    [selectionAnchor, setRange],
  );

  React.useEffect(() => {
    if (disabled) {
      setSelectionAnchor(undefined);
      setIsOpen(false);
    }
  }, [disabled]);

  return (
    <div className={cn("pm-date-picker pm-range-picker", className)}>
      <Popover
        open={isOpen}
        onOpenChange={(open) => {
          if (disabled) return;
          if (open) captureDirection();
          setSelectionAnchor(undefined);
          if (open) setLeftViewDate(resolveInitialLeftView());
          setIsOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            className="pm-date-picker-trigger"
            disabled={disabled}
            {...triggerProps}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
          >
            {range?.[0] && range?.[1] ? (
              <span className="pm-date-picker-value">
                {formatDate(range[0], { dateStyle: "short" })} –{" "}
                {formatDate(range[1], { dateStyle: "short" })}
              </span>
            ) : (
              <span className="pm-date-picker-placeholder">
                {placeholder[0]} – {placeholder[1]}
              </span>
            )}
            <CalendarIcon className="pm-date-picker-icon" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="pm-date-picker-content pm-range-picker-content"
          dir={popupDirection}
          align="start"
          role="dialog"
          aria-label={t("date.rangeCalendar")}
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <div className="pm-range-picker-panels">
            <CalendarPicker
              value={selectionAnchor ?? range?.[0]}
              selectedDates={visibleSelection}
              viewDate={leftViewDate}
              onViewDateChange={(next) => setLeftViewDate(startOfMonth(next))}
              firstDayOfWeek={firstDayOfWeek}
              onSelect={handleRangeSelect}
            />
            <CalendarPicker
              value={selectionAnchor ? undefined : range?.[1]}
              selectedDates={visibleSelection}
              viewDate={rightViewDate}
              onViewDateChange={(next) =>
                setLeftViewDate(subMonths(startOfMonth(next), 1))
              }
              firstDayOfWeek={firstDayOfWeek}
              initialFocus={false}
              onSelect={handleRangeSelect}
            />
          </div>
          <div className="pm-date-picker-actions">
            <ButtonPrimitive size="sm" onClick={() => setIsOpen(false)}>
              {t("actions.ok")}
            </ButtonPrimitive>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
});

export interface DateTimePickerProps
  extends Omit<DatePickerProps, "onClear" | "clearLabel"> {
  /** Minute increment offered by the time selector. */
  minuteStep?: number;
}

export const DateTimePicker = React.forwardRef<
  HTMLButtonElement,
  DateTimePickerProps
>((forwardedProps, ref) => {
  const { t, formatDate } = useUiI18n();
  const { triggerRef, popupDirection, captureDirection } =
    usePickerTriggerDirection(ref);
  const {
    className,
    value: valueProp,
    defaultValue,
    onValueChange,
    placeholder = t("date.dateTime"),
    disabled = false,
    minuteStep = 30,
    firstDayOfWeek = 0,
    ...triggerProps
  } = forwardedProps;
  // Validate even while the portal is closed, matching the TimePicker contract.
  validateMinuteStep(minuteStep);
  const [dateTime, setDateTime] = useControllableState({
    value: valueProp,
    controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
    defaultValue,
    onChange: onValueChange,
  });

  const [isOpen, setIsOpen] = React.useState(false);
  React.useEffect(() => {
    if (disabled) setIsOpen(false);
  }, [disabled]);

  const handleDateSelect = (date: Date) => {
    // A date selected into an empty field starts at local midnight rather than
    // inheriting an arbitrary current minute that is absent from the time list.
    // Preserve the hours/minutes of an existing value across date changes.
    const next = new Date(date);
    next.setHours(dateTime?.getHours() ?? 0, dateTime?.getMinutes() ?? 0, 0, 0);
    setDateTime(next);
  };

  const handleTimeSelect = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const next = new Date(dateTime || new Date());
    next.setHours(hours, minutes, 0, 0);
    setDateTime(next);
  };

  return (
    <div className={cn("pm-date-picker", className)}>
      <Popover
        open={isOpen}
        onOpenChange={(open) => {
          if (!disabled) {
            if (open) captureDirection();
            setIsOpen(open);
          }
        }}
      >
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            className="pm-date-picker-trigger"
            disabled={disabled}
            {...triggerProps}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
          >
            {dateTime ? (
              <span className="pm-date-picker-value">
                {formatDate(dateTime, {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
              </span>
            ) : (
              <span className="pm-date-picker-placeholder">{placeholder}</span>
            )}
            <CalendarIcon className="pm-date-picker-icon" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="pm-date-picker-content"
          dir={popupDirection}
          align="start"
          role="dialog"
          aria-label={t("date.dateTimeCalendar")}
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <CalendarPicker
            value={dateTime}
            firstDayOfWeek={firstDayOfWeek}
            onSelect={handleDateSelect}
          />
          <div className="pm-date-time-picker-time">
            <TimePicker
              value={dateTime ? format(dateTime, "HH:mm") : ""}
              onValueChange={handleTimeSelect}
              minuteStep={minuteStep}
              disabled={disabled}
              aria-label={t("time.select")}
            />
          </div>
          <div className="pm-date-picker-actions">
            <ButtonPrimitive size="sm" onClick={() => setIsOpen(false)}>
              {t("actions.ok")}
            </ButtonPrimitive>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
});

DateTimePicker.displayName = "DateTimePicker";
RangePicker.displayName = "RangePicker";
