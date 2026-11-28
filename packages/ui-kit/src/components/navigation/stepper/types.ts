import * as React from "react";

/** The status of a single step. */
export type StepStatus = "completed" | "error" | "active" | "pending";

/** Represents a single step's configuration. */
export interface StepItem {
  /** Stable key used when steps can be reordered. */
  key?: React.Key;
  /** The primary title of the step. */
  title: React.ReactNode;
  /** An optional subtitle or description for the step. */
  description?: React.ReactNode;
  /** Explicit status override. */
  status?: StepStatus;
  /** Optional custom icon replacing the default number/status icon. */
  icon?: React.ReactNode;
  /** Whether this individual step cannot be activated. */
  disabled?: boolean;
}

export interface StepperProps extends Omit<
  React.OlHTMLAttributes<HTMLOListElement>,
  "onChange"
> {
  /** Items rendered by the stepper. */
  items: StepItem[];
  /** Active step index. */
  value?: number;
  /** Initial active step index for uncontrolled use. @defaultValue 0 */
  defaultValue?: number;
  /** Called when an interactive step changes the active index. */
  onValueChange?: (value: number) => void;
  /** Disable all interactive steps. */
  disabled?: boolean;
  /** Direction in which step items are arranged.
   * @defaultValue "horizontal"
   */
  direction?: "horizontal" | "vertical";
  /** Visual size applied to step indicators and spacing.
   * @defaultValue "md"
   */
  size?: "sm" | "md" | "lg";
  /** Shows numeric step indicators when a step has no custom icon.
   * @defaultValue true
   */
  showStepNumbers?: boolean;
}
