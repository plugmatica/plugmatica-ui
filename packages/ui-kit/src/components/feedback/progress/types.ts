import * as React from "react";

/**
 * Semantic color intent of the progress indicator.
 * @public
 */
export type ProgressColor = "primary" | "success" | "warning" | "destructive";

/**
 * Props for the Progress component.
 * @public
 */
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Current progress value (0-100).
   * If undefined, the component enters indeterminate state.
   */
  value?: number;

  /**
   * Maximum value of the progress.
   * @defaultValue 100
   */
  max?: number;

  /**
   * Semantic color intent.
   * @defaultValue "primary"
   */
  color?: ProgressColor;

  /**
   * Whether to show the percentage text.
   * @defaultValue false
   */
  showValue?: boolean;

  /** Position of the visible percentage for linear progress. Circular overlays are unchanged. @defaultValue "above" */
  valuePosition?: "above" | "end";

  /**
   * Custom label rendered alongside the progress.
   */
  label?: React.ReactNode;

  /**
   * Visual style of the indicator.
   * @defaultValue "linear"
   */
  type?: "linear" | "circular";

  /**
   * Thickness of the progress bar or stroke.
   * @defaultValue "4px" for linear, "2px" for circular.
   */
  thickness?: string | number;

  /**
   * Diameter of the circular progress indicator.
   * Only applicable when type is "circular".
   * @defaultValue "40px"
   */
  size?: string | number;
}
