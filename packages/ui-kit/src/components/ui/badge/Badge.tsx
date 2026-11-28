import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

/**
 * Visual style of the badge.
 * @public
 */
export type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "warning"
  | "info"
  | "destructive"
  | "outline";

/**
 * Size of the badge.
 * @public
 */
export type BadgeSize = "sm" | "md" | "lg";

/** Optional semantic marker rendered before the badge label. */
export type BadgeIndicator = "dot" | "pulse" | React.ReactElement;

function getBadgeContentMetadata(
  children: React.ReactNode,
  hasIndicator: boolean,
) {
  if (typeof children === "number") {
    const value = String(children);
    return { compact: !hasIndicator && value.length === 1, numeric: true };
  }

  if (typeof children === "string") {
    const value = children.trim();
    return {
      compact: !hasIndicator && Array.from(value).length === 1,
      numeric: /^\d+$/.test(value),
    };
  }

  return { compact: false, numeric: false };
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /**
   * Visual style of the badge.
   *
   * @defaultValue "default"
   */
  variant?: BadgeVariant;

  /**
   * Size of the badge.
   *
   * @defaultValue "md"
   */
  size?: BadgeSize;

  /**
   * Optional semantic marker before the label. Use `"dot"` for a persisted
   * status, `"pulse"` for genuinely live/ongoing state, or pass an icon element
   * when the icon itself improves recognition. The visible label remains the
   * accessible status text.
   */
  indicator?: BadgeIndicator;
}
/**
 * Passive badge for short status/metadata labels.
 * Token-driven and theme-aware via semantic tokens and data-variant styling.
 * Use an interactive control such as Button when the surface itself must be actionable.
 *
 * @public
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = "default",
      size = "md",
      indicator,
      children,
      ...props
    },
    ref,
  ) => {
    const hasIndicator = indicator != null;
    const { compact, numeric } = getBadgeContentMetadata(
      children,
      hasIndicator,
    );

    return (
      <span
        ref={ref}
        data-slot="badge"
        data-variant={variant}
        data-size={size}
        data-compact={compact ? "true" : undefined}
        data-numeric={numeric ? "true" : undefined}
        data-has-indicator={hasIndicator ? "true" : undefined}
        className={cn("pm-badge", className)}
        {...props}
      >
        {indicator ? (
          <span
            className="pm-badge-indicator"
            data-indicator={
              indicator === "dot" || indicator === "pulse" ? indicator : "icon"
            }
            aria-hidden="true"
          >
            {indicator === "dot" || indicator === "pulse" ? null : indicator}
          </span>
        ) : null}
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";

export default Badge;
