import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { NumberInput } from "../input/number/NumberInput";

export interface NumberRangeProps {
  /** Additional CSS class names applied to the number-range input root. */
  className?: string;
  /** Controlled numeric range. */
  value?: [number | null, number | null];
  /** Initial numeric range used when the number-range input is uncontrolled. */
  defaultValue?: [number | null, number | null];
  /** Called when the numeric range changes. */
  onValueChange?: (range: [number | null, number | null]) => void;
  /** Placeholder text shown when the number-range input has no selected value. */
  placeholder?: [string, string];
  /** Disables interaction with the number-range input when true. */
  disabled?: boolean;
  /** Minimum numeric value accepted by the control. */
  min?: number;
  /** Maximum numeric value accepted by the control. */
  max?: number;
  /** Accessible label announced for the control. */
  "aria-label"?: string;
}

export const NumberRange = React.forwardRef<HTMLInputElement, NumberRangeProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = [null, null],
      onValueChange,
      placeholder = ["Min", "Max"],
      disabled = false,
      min,
      max,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const [range = [null, null], setRange] = useControllableState({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    return (
      <div
        className={cn("pm-number-range", className)}
        role="group"
        aria-label={ariaLabel}
      >
        <NumberInput
          ref={ref}
          value={range[0]}
          onValueChange={(next) =>
            setRange((current) => [next, current?.[1] ?? null])
          }
          placeholder={placeholder[0]}
          aria-label={ariaLabel ? `${ariaLabel} minimum` : "Minimum value"}
          disabled={disabled}
          min={min}
          max={
            range[1] === null
              ? max
              : max === undefined
                ? range[1]
                : Math.min(range[1], max)
          }
          {...props}
        />
        <span className="pm-number-range-separator" aria-hidden="true">
          -
        </span>
        <NumberInput
          value={range[1]}
          onValueChange={(next) =>
            setRange((current) => [current?.[0] ?? null, next])
          }
          placeholder={placeholder[1]}
          aria-label={ariaLabel ? `${ariaLabel} maximum` : "Maximum value"}
          disabled={disabled}
          min={
            range[0] === null
              ? min
              : min === undefined
                ? range[0]
                : Math.max(range[0], min)
          }
          max={max}
        />
      </div>
    );
  },
);

NumberRange.displayName = "NumberRange";
