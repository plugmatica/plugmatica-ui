/**
 * Spacer – a visual gap component.
 *
 * Prefer {@link Stack} for spacing between inline UI elements. Use Spacer
 * when you need vertical or horizontal breathing room between larger blocks,
 * such as sections on a page or between major layout regions.
 * Each size maps directly to a shared `--pm-space-*` token; spacers do not
 * grow to fill a row unless their caller explicitly opts in (e.g. `flex-1`).
 *
 * @category Layout
 * @sidebar 3
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type SpacerAxis = "x" | "y";
export type SpacerSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface SpacerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Direction of the space.
   *
   * @defaultValue "y"
   */
  axis?: SpacerAxis;

  /**
   * Size scale of the space.
   *
   * @defaultValue "md"
   */
  size?: SpacerSize;
}

/**
 * Root Spacer component.
 *
 * Renders an empty block element with a token-based width/height.
 */
export const Spacer = React.forwardRef<HTMLDivElement, SpacerProps>(
  ({ className, axis = "y", size = "md", ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-slot="spacer"
        data-axis={axis}
        data-size={size}
        className={cn("pm-spacer", className)}
        aria-hidden="true"
        {...props}
      />
    );
  },
);

Spacer.displayName = "Spacer";

export default Spacer;
