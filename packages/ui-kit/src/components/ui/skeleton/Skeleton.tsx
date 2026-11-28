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
 * Accepts all `div` props for sizing and layout.
 *
 * @public
 */
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

/**
 * A skeleton placeholder for loading states.
 *
 * @example
 * ```tsx
 * <Skeleton className="h-4 w-32" />
 * <Skeleton className="h-8 w-full rounded-md" />
 * ```
 *
 * @public
 */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-slot="skeleton"
        className={cn("pm-skeleton", className)}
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
 * <SkeletonText className="w-40" />
 * <SkeletonText className="w-64" />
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
 * <SkeletonTitle className="w-48" />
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
 * <SkeletonAvatar className="h-12 w-12" />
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
 * <SkeletonButton className="w-32" />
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
