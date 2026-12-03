import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /**
   * Visual size of the spinner.
   * @defaultValue "md"
   */
  size?: SpinnerSize;
}

/**
 * Token-driven, reusable spinner.
 *
 * - Uses `.pm-spinner` for all visual styles.
 * - `size` only affects `data-size` (CSS decides the actual size).
 */
export const Spinner: React.FC<SpinnerProps> = ({
  size = "md",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  role,
  ...props
}) => {
  // Either supported accessible-name mechanism makes the indicator meaningful.
  const hasAccessibleName = Boolean(
    ariaLabel?.trim() || ariaLabelledBy?.trim(),
  );
  const ariaHidden = hasAccessibleName ? undefined : true;

  return (
    <span
      {...props}
      className={cn("pm-spinner", className)}
      data-size={size}
      aria-hidden={ariaHidden}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      role={hasAccessibleName ? (role ?? "status") : role}
    />
  );
};

export default Spinner;
