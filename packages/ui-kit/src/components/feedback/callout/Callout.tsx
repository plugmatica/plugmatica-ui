/**
 * Callout – semantic inline feedback block.
 *
 * Use for contextual info, warnings, success messages, or inline errors.
 *
 * @category Feedback
 * @sidebar 2
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

export type CalloutVariant =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

export type CalloutSize = "sm" | "md";

export interface CalloutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Visual intent.
   *
   * @defaultValue "neutral"
   */
  variant?: CalloutVariant;

  /**
   * Compactness / padding scale.
   *
   * @defaultValue "md"
   */
  size?: CalloutSize;

  /**
   * Optional leading icon.
   */
  icon?: React.ReactNode;

  /**
   * Title text (bold).
   */
  title?: React.ReactNode;

  /**
   * Secondary description under title.
   */
  description?: React.ReactNode;

  /**
   * Right aligned actions area (e.g. buttons, links).
   */
  actions?: React.ReactNode;
}

/**
 * Root Callout component.
 *
 * Layout:
 *  [icon] [title + description + children] [actions]
 */
// Do not use truthiness here: ReactNode can legitimately be the number 0.
// Empty strings and booleans still represent no rendered content.
const hasRenderableContent = (value: React.ReactNode) =>
  value !== null &&
  value !== undefined &&
  typeof value !== "boolean" &&
  value !== "";

export const Callout = React.forwardRef<HTMLDivElement, CalloutProps>(
  (
    {
      className,
      variant = "neutral",
      size = "md",
      icon,
      title,
      description,
      actions,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        data-slot="callout"
        data-variant={variant}
        data-size={size}
        className={cn("pm-callout", className)}
        {...props}
      >
        {hasRenderableContent(icon) && (
          <div
            data-slot="callout-icon"
            className="pm-callout-icon"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}

        <div data-slot="callout-body" className="pm-callout-body">
          {hasRenderableContent(title) && (
            <div data-slot="callout-title" className="pm-callout-title">
              {title}
            </div>
          )}

          {hasRenderableContent(description) && (
            <div
              data-slot="callout-description"
              className="pm-callout-description"
            >
              {description}
            </div>
          )}
          {children}
        </div>

        {hasRenderableContent(actions) && (
          <div data-slot="callout-actions" className="pm-callout-actions">
            {actions}
          </div>
        )}
      </div>
    );
  },
);

Callout.displayName = "Callout";

export default Callout;
