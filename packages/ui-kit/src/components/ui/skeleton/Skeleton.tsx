/**
 * A skeleton placeholder for loading states.
 * @category Feedback
 * @sidebar 3
 */

"use client";

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

/**
 * Props for {@link Skeleton}.
 *
 * Accepts native div props plus explicit, responsive placeholder dimensions.
 *
 * @public
 */
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Explicit placeholder width; a number is CSS pixels. Presets keep their token default when omitted. */
  width?: React.CSSProperties["width"];
  /** Explicit placeholder height; a number is CSS pixels. Presets keep their token default when omitted. */
  height?: React.CSSProperties["height"];
}

/**
 * A skeleton placeholder for loading states.
 *
 * @example
 * ```tsx
 * <Skeleton height={16} width={128} />
 * <Skeleton height={32} width="100%" />
 * ```
 *
 * @public
 */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, width, height, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-slot="skeleton"
        className={cn("pm-skeleton", className)}
        style={
          width == null && height == null ? style : { width, height, ...style }
        }
        {...props}
        aria-hidden={props["aria-hidden"] ?? true}
      />
    );
  },
);

Skeleton.displayName = "Skeleton";

export default Skeleton;

/**
 * A thin text-line skeleton preset.
 *
 * @example
 * ```tsx
 * <SkeletonText width={160} />
 * <SkeletonText width={256} />
 * ```
 *
 * @public
 */
export const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <Skeleton
      ref={ref}
      className={cn("pm-skeleton-text", className)}
      {...props}
    />
  ),
);

SkeletonText.displayName = "SkeletonText";

/**
 * A larger heading-style skeleton preset.
 *
 * @example
 * ```tsx
 * <SkeletonTitle width={192} />
 * ```
 *
 * @public
 */
export const SkeletonTitle = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <Skeleton
      ref={ref}
      className={cn("pm-skeleton-title", className)}
      {...props}
    />
  ),
);

SkeletonTitle.displayName = "SkeletonTitle";

/**
 * A circular avatar skeleton preset.
 *
 * @example
 * ```tsx
 * <SkeletonAvatar />
 * <SkeletonAvatar width={48} height={48} />
 * ```
 *
 * @public
 */
export const SkeletonAvatar = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <Skeleton
      ref={ref}
      className={cn("pm-skeleton-avatar", className)}
      {...props}
    />
  ),
);

SkeletonAvatar.displayName = "SkeletonAvatar";

/**
 * A button-like skeleton preset.
 *
 * @example
 * ```tsx
 * <SkeletonButton width={128} />
 * ```
 *
 * @public
 */
export const SkeletonButton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <Skeleton
      ref={ref}
      className={cn("pm-skeleton-button", className)}
      {...props}
    />
  ),
);

SkeletonButton.displayName = "SkeletonButton";
