import { Check, X } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import "./Stepper.css";
import type { StepperProps, StepStatus } from "./types";

/** Sequential progress indicator with optional non-linear activation. */
export function Stepper({
  items,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  disabled = false,
  direction = "horizontal",
  className,
  size = "md",
  showStepNumbers = true,
  ...props
}: StepperProps) {
  const { t } = useUiI18n();
  const [value = 0, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });

  if (
    !Number.isInteger(value) ||
    value < 0 ||
    (items.length > 0 && value >= items.length)
  ) {
    throw new RangeError(
      "Stepper value must be a valid zero-based item index.",
    );
  }

  const statusLabel = (status: StepStatus) => {
    switch (status) {
      case "completed":
        return t("stepper.completed");
      case "error":
        return t("stepper.error");
      case "active":
        return t("stepper.active");
      default:
        return t("stepper.pending");
    }
  };

  return (
    <ol
      className={cn("pm-stepper", className)}
      data-direction={direction}
      data-size={size}
      aria-disabled={disabled || undefined}
      {...props}
    >
      {items.map((item, index) => {
        let status: StepStatus = item.status || "pending";
        if (!item.status) {
          if (index < value) status = "completed";
          else if (index === value) status = "active";
        }

        const hasActivation = Boolean(onValueChange);
        const stepDisabled = disabled || Boolean(item.disabled);
        const content = (
          <>
            <div className="pm-stepper-header" aria-hidden="true">
              <div className="pm-stepper-icon-container">
                {item.icon ? (
                  <span className="pm-stepper-icon">{item.icon}</span>
                ) : status === "completed" ? (
                  <Check className="pm-stepper-status-icon" />
                ) : status === "error" ? (
                  <X className="pm-stepper-status-icon" />
                ) : (
                  showStepNumbers && (
                    <span className="pm-stepper-number">{index + 1}</span>
                  )
                )}
              </div>
              {index < items.length - 1 ? (
                <div className="pm-stepper-connector" />
              ) : null}
            </div>
            <div className="pm-stepper-content">
              <div className="pm-stepper-title">{item.title}</div>
              {item.description ? (
                <div className="pm-stepper-description">{item.description}</div>
              ) : null}
              <span className="sr-only">{statusLabel(status)}</span>
            </div>
          </>
        );

        return (
          <li
            key={item.key ?? index}
            className="pm-stepper-item"
            data-status={status}
          >
            {hasActivation ? (
              <button
                type="button"
                className="pm-stepper-control"
                disabled={stepDisabled}
                aria-current={status === "active" ? "step" : undefined}
                onClick={() => setValue(index)}
              >
                {content}
              </button>
            ) : (
              <div
                className="pm-stepper-control"
                aria-current={status === "active" ? "step" : undefined}
                aria-disabled={stepDisabled || undefined}
              >
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
