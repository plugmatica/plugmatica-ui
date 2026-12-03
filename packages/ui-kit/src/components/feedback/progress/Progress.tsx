import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { ProgressProps } from "./types";

const DEFAULT_MAX = 100;

function normalizeMax(max: number): number {
  return Number.isFinite(max) && max > 0 ? max : DEFAULT_MAX;
}

function normalizeValue(
  value: number | undefined,
  max: number,
): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), max);
}

function progressPercent(value: number, max: number): number {
  return (value / max) * 100;
}

/** Internal Linear Progress implementation. */
const LinearProgress: React.FC<
  ProgressProps & { ref?: React.Ref<HTMLDivElement> }
> = ({
  value,
  max = DEFAULT_MAX,
  color = "primary",
  showValue = false,
  valuePosition = "above",
  label,
  thickness,
  className,
  style,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}) => {
  const labelId = React.useId();
  const safeMax = normalizeMax(max);
  const safeValue = normalizeValue(value, safeMax);
  const isIndeterminate = safeValue === undefined;
  const hasLabel = Boolean(label) || label === 0;
  const percentage = isIndeterminate ? 0 : progressPercent(safeValue, safeMax);
  const showPercentage = showValue && !isIndeterminate;
  const inlineValue = valuePosition === "end" && showPercentage;
  const percentageText = showPercentage ? (
    <div className="pm-progress-value-text">{Math.round(percentage)}%</div>
  ) : null;
  const track = (
    <div className="pm-progress-track" aria-hidden="true">
      <div
        className="pm-progress-indicator"
        style={{ width: isIndeterminate ? "100%" : `${percentage}%` }}
      />
    </div>
  );

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={ariaLabel}
      aria-labelledby={
        ariaLabelledBy ?? (!ariaLabel && hasLabel ? labelId : undefined)
      }
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      className={cn("pm-progress pm-progress-linear", className)}
      data-color={color}
      data-state={isIndeterminate ? "indeterminate" : "determinate"}
      style={
        {
          ...style,
          ...(thickness == null
            ? {}
            : {
                "--pm-progress-thickness":
                  typeof thickness === "number" ? `${thickness}px` : thickness,
              }),
        } as React.CSSProperties
      }
      {...props}
    >
      {hasLabel || (showPercentage && !inlineValue) ? (
        <div className="pm-progress-header">
          {hasLabel ? (
            <div id={labelId} className="pm-progress-label">
              {label}
            </div>
          ) : null}
          {!inlineValue && percentageText}
        </div>
      ) : null}
      {inlineValue ? (
        <div className="pm-progress-value-row">
          {track}
          {percentageText}
        </div>
      ) : (
        track
      )}
    </div>
  );
};

/** Internal Circular Progress implementation. */
const CircularProgress: React.FC<
  ProgressProps & { ref?: React.Ref<HTMLDivElement> }
> = ({
  value,
  max = DEFAULT_MAX,
  color = "primary",
  showValue = false,
  label,
  size,
  thickness,
  className,
  style,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}) => {
  const labelId = React.useId();
  const safeMax = normalizeMax(max);
  const safeValue = normalizeValue(value, safeMax);
  const isIndeterminate = safeValue === undefined;
  const hasLabel = Boolean(label) || label === 0;
  const percentage = isIndeterminate ? 0 : progressPercent(safeValue, safeMax);
  const strokeDashoffset = isIndeterminate ? undefined : 100 - percentage;

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={ariaLabel}
      aria-labelledby={
        ariaLabelledBy ?? (!ariaLabel && hasLabel ? labelId : undefined)
      }
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      className={cn("pm-progress pm-progress-circular", className)}
      data-color={color}
      data-state={isIndeterminate ? "indeterminate" : "determinate"}
      style={
        {
          ...style,
          ...(size == null
            ? {}
            : {
                "--pm-progress-size":
                  typeof size === "number" ? `${size}px` : size,
              }),
          ...(thickness == null
            ? {}
            : {
                "--pm-progress-stroke-width":
                  typeof thickness === "number" ? `${thickness}px` : thickness,
              }),
        } as React.CSSProperties
      }
      {...props}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle
          className="pm-progress-track-circle"
          cx="50"
          cy="50"
          pathLength="100"
        />
        <circle
          className="pm-progress-indicator-circle"
          cx="50"
          cy="50"
          pathLength="100"
          style={{
            strokeDasharray: isIndeterminate ? undefined : 100,
            strokeDashoffset,
          }}
        />
      </svg>
      {hasLabel ? (
        <div id={labelId} className="pm-progress-label-overlay">
          {label}
        </div>
      ) : null}
      {showValue && !isIndeterminate && !hasLabel ? (
        <div className="pm-progress-value-overlay">
          {Math.round(percentage)}%
        </div>
      ) : null}
    </div>
  );
};

/** A progress indicator used to display the completion status of a process. */
export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ type = "linear", valuePosition, ...props }, ref) => {
    if (type === "circular") {
      return <CircularProgress {...props} ref={ref} />;
    }
    return (
      <LinearProgress {...props} valuePosition={valuePosition} ref={ref} />
    );
  },
);

Progress.displayName = "Progress";
