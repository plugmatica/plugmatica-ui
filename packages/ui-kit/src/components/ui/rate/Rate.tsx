import { Star } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";

export interface RateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Number of rating items rendered by the control. */
  count?: number;
  /** Controlled rating. */
  value?: number;
  /** Initial rating used when the rate is uncontrolled. */
  defaultValue?: number;
  /** Called when the rating changes. */
  onValueChange?: (value: number) => void;
  /** Disables interaction with the rate when true. */
  disabled?: boolean;
  /** Allows the current rating to be cleared by selecting it again. */
  allowClear?: boolean;
}

function validateCount(count: number): number {
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError("Rate count must be a positive integer.");
  }
  return count;
}

function normalizeValue(value: number, count: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(Math.round(value), 0), count);
}

export const Rate = React.forwardRef<HTMLDivElement, RateProps>(
  (
    {
      className,
      count = 5,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      disabled = false,
      allowClear = true,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      onBlur,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const validCount = validateCount(count);
    const [rawValue = 0, setValue] = useControllableState({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const value = normalizeValue(rawValue, validCount);
    const [hoverValue, setHoverValue] = React.useState<number | null>(null);
    const [focusValue, setFocusValue] = React.useState(value || 1);
    const starRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const stars = Array.from({ length: validCount }, (_, index) => index + 1);

    React.useEffect(() => {
      if (value > 0) setFocusValue(value);
    }, [value]);

    const selectValue = (next: number) => {
      if (disabled) return;
      setFocusValue(next);
      setValue(allowClear && next === value ? 0 : next);
    };

    const commitKeyboardValue = (next: number) => {
      const resolved = ((next - 1 + validCount) % validCount) + 1;
      setFocusValue(resolved);
      setValue(resolved);
      starRefs.current[resolved - 1]?.focus();
    };

    const activeFocusValue = Math.min(Math.max(focusValue, 1), validCount);
    const displayValue = hoverValue ?? value;

    return (
      <div
        ref={ref}
        role="radiogroup"
        className={cn("pm-rate", className)}
        onMouseLeave={(event) => {
          setHoverValue(null);
          onMouseLeave?.(event);
        }}
        onBlur={onBlur}
        data-disabled={disabled || undefined}
        aria-disabled={disabled || undefined}
        aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? t("rate.label"))}
        aria-labelledby={ariaLabelledBy}
        {...props}
      >
        {stars.map((star) => {
          const isActive = star <= displayValue;
          const isChecked = star === value;
          return (
            <button
              key={star}
              ref={(node) => {
                starRefs.current[star - 1] = node;
              }}
              type="button"
              role="radio"
              aria-label={t("rate.value", { value: star, count: validCount })}
              aria-checked={isChecked}
              disabled={disabled}
              tabIndex={disabled ? -1 : star === activeFocusValue ? 0 : -1}
              className={cn("pm-rate-star", isActive && "pm-rate-star-active")}
              onClick={() => selectValue(star)}
              onFocus={() => {
                setFocusValue(star);
                setHoverValue(null);
              }}
              onMouseEnter={() => {
                if (!disabled) setHoverValue(star);
              }}
              onKeyDown={(event) => {
                if (disabled) return;
                // Horizontal arrows follow visual direction; vertical arrows
                // retain numeric order. Read the computed direction so CSS and
                // inherited <html dir> both work (including portalled hosts).
                const directionOwner =
                  event.currentTarget.closest<HTMLElement>("[dir]");
                const explicitDirection = directionOwner?.getAttribute("dir");
                const rtl =
                  explicitDirection === "rtl" ||
                  (explicitDirection !== "ltr" &&
                    getComputedStyle(event.currentTarget).direction === "rtl");
                switch (event.key) {
                  case "ArrowRight":
                    event.preventDefault();
                    commitKeyboardValue(star + (rtl ? -1 : 1));
                    break;
                  case "ArrowLeft":
                    event.preventDefault();
                    commitKeyboardValue(star + (rtl ? 1 : -1));
                    break;
                  case "ArrowDown":
                    event.preventDefault();
                    commitKeyboardValue(star - 1);
                    break;
                  case "ArrowUp":
                    event.preventDefault();
                    commitKeyboardValue(star + 1);
                    break;
                  case "Home":
                    event.preventDefault();
                    commitKeyboardValue(1);
                    break;
                  case "End":
                    event.preventDefault();
                    commitKeyboardValue(validCount);
                    break;
                }
              }}
            >
              <Star
                className="pm-rate-star-inner"
                fill={isActive ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    );
  },
);

Rate.displayName = "Rate";
