import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../select";
import { generateTimeOptions, validateMinuteStep } from "./timeOptions";

export interface TimePickerProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "defaultValue" | "onChange" | "value"
  > {
  /** Additional CSS class names applied to the time picker root. */
  className?: string;
  /** Disables interaction with the time picker when true. */
  disabled?: boolean;
  /** Controlled selected time. */
  value?: string;
  /** Initial selected time used when the time picker is uncontrolled. */
  defaultValue?: string;
  /** Called when the selected time changes. */
  onValueChange?: (time: string) => void;
  /** Placeholder text shown when the time picker has no selected value. */
  placeholder?: string;
  /** Minute increment. Must be an integer divisor of 60 from 1 to 60. */
  minuteStep?: number;
}

export { validateMinuteStep } from "./timeOptions";

export const TimePicker = React.forwardRef<HTMLButtonElement, TimePickerProps>(
  (forwardedProps, ref) => {
    const { t } = useUiI18n();
    const {
      className,
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder = t("time.select"),
      disabled = false,
      minuteStep = 30,
      ...triggerProps
    } = forwardedProps;
    const [time, setTime] = useControllableState({
      value: valueProp,
      controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
      defaultValue,
      onChange: onValueChange,
    });
    const options = React.useMemo(
      () => generateTimeOptions(minuteStep, time),
      [minuteStep, time],
    );

    // Select.Content lives in a portal. A nested RTL field cannot rely on
    // document direction for the portalled listbox or its keyboard behaviour.
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => triggerRef.current!);
    const [popupDirection, setPopupDirection] = React.useState<"ltr" | "rtl">(
      "ltr",
    );
    const captureDirection = React.useCallback(() => {
      if (!triggerRef.current) return;
      // Radix may apply its own direction to the trigger. Read the hosting
      // wrapper instead, unless the caller explicitly supplied `dir`.
      const requested = triggerProps.dir;
      const inherited = getComputedStyle(
        triggerRef.current.parentElement ?? triggerRef.current,
      ).direction;
      setPopupDirection(
        requested === "rtl" || (requested !== "ltr" && inherited === "rtl")
          ? "rtl"
          : "ltr",
      );
    }, [triggerProps.dir]);
    React.useEffect(captureDirection, [captureDirection]);

    return (
      <div className={cn("pm-time-picker", className)}>
        <Select
          value={time ?? ""}
          onValueChange={(next) => setTime(next)}
          onOpenChange={(open) => {
            if (open) captureDirection();
          }}
          dir={popupDirection}
          disabled={disabled}
        >
          <SelectTrigger
            ref={triggerRef}
            className="pm-time-picker-trigger"
            placeholder={placeholder}
            {...triggerProps}
          />
          <SelectContent className="pm-time-picker-content" align="start">
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  },
);

TimePicker.displayName = "TimePicker";

export interface TimeRangePickerProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "defaultValue" | "onChange"
  > {
  /** Additional CSS class names applied to the time-range picker root. */
  className?: string;
  /** Controlled selected time range. */
  value?: [string, string];
  /** Initial selected time range used when the time-range picker is uncontrolled. */
  defaultValue?: [string, string];
  /** Called when the selected time range changes. */
  onValueChange?: (range: [string, string]) => void;
  /** Placeholder text shown when the time-range picker has no selected value. */
  placeholder?: [string, string];
  /** Disables interaction with the time-range picker when true. */
  disabled?: boolean;
  /** Minute increment offered by the time selector. */
  minuteStep?: number;
}

export const TimeRangePicker = React.forwardRef<
  HTMLButtonElement,
  TimeRangePickerProps
>((forwardedProps, ref) => {
  const { t } = useUiI18n();
  const {
    className,
    value: valueProp,
    defaultValue,
    onValueChange,
    placeholder = [t("time.start"), t("time.end")],
    disabled = false,
    minuteStep = 30,
    ...props
  } = forwardedProps;
  const [range = ["", ""], setRange] = useControllableState({
    value: valueProp,
    controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
    defaultValue,
    onChange: onValueChange,
  });

  validateMinuteStep(minuteStep);

  return (
    <div className={cn("pm-time-range-picker", className)} {...props}>
      <TimePicker
        ref={ref}
        value={range[0]}
        onValueChange={(next) => setRange([next, range[1] || next])}
        placeholder={placeholder[0]}
        disabled={disabled}
        minuteStep={minuteStep}
        aria-label={placeholder[0]}
      />
      <span className="pm-time-range-separator" aria-hidden="true">
        –
      </span>
      <TimePicker
        value={range[1]}
        onValueChange={(next) => setRange([range[0] || next, next])}
        placeholder={placeholder[1]}
        disabled={disabled}
        minuteStep={minuteStep}
        aria-label={placeholder[1]}
      />
    </div>
  );
});

TimeRangePicker.displayName = "TimeRangePicker";
