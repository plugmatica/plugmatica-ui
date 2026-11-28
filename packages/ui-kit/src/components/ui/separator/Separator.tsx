/**
 * A simple visual separator used to divide content.
 * @category Layout
 * @sidebar 2
 */

"use client";

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

/**
 * Props for {@link Separator}.
 *
 * @public
 */
export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Orientation of the separator.
   *
   * @defaultValue "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * If true, hides the separator from assistive technologies, even if an
   * inherited `aria-hidden` prop is supplied.
   *
   * @defaultValue false
   */
  decorative?: boolean;

  /**
   * If true, a vertical separator stretches to fill the cross-axis of
   * its parent flex/grid row.
   *
   * Useful for layout separators. Disable this for top bars, toolbars,
   * and compact chrome where a fixed-height separator should be centered.
   *
   * @defaultValue true
   */
  stretch?: boolean;
}

/**
 * A simple visual separator used to divide content.
 *
 * @example
 * ```tsx
 * <Separator />
 *
 * <div className="flex gap-4">
 *   <span>Left</span>
 *   <Separator orientation="vertical" />
 *   <span>Right</span>
 * </div>
 *
 * <div className="flex items-center gap-2">
 *   <Button>One</Button>
 *   <Separator orientation="vertical" stretch={false} className="h-8" />
 *   <Button>Two</Button>
 * </div>
 * ```
 *
 * @public
 */
export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    {
      className,
      orientation = "horizontal",
      decorative = false,
      stretch = true,
      "aria-hidden": ariaHidden,
      role,
      ...props
    },
    ref,
  ) => {
    const isSemantic = !decorative;

    return (
      <div
        ref={ref}
        role={isSemantic ? (role ?? "separator") : undefined}
        aria-hidden={decorative ? true : ariaHidden}
        aria-orientation={isSemantic ? orientation : undefined}
        data-slot="separator"
        data-orientation={orientation}
        data-stretch={orientation === "vertical" && stretch ? "" : undefined}
        className={cn("pm-separator", className)}
        {...props}
      />
    );
  },
);

Separator.displayName = "Separator";

export default Separator;
