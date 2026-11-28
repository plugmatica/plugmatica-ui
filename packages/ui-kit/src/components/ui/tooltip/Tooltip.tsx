/**
 * Tooltip
 * @category Overlays
 * @sidebar 4
 *
 * Note:
 *   Wrap your application in <TooltipProvider> ONCE at the root.
 *   Do NOT wrap every Tooltip individually.
 *
 * Example:
 *   <TooltipProvider>
 *     <App />
 *   </TooltipProvider>
 */

"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../../../foundations/lib/cn";

/* ───────────────────────── Provider ───────────────────────── */

export interface TooltipProviderProps
  extends TooltipPrimitive.TooltipProviderProps {}

/**
 * TooltipProvider
 *
 * Wrap once at the app or layout level to control delay globally.
 *
 * @example
 * ```tsx
 * <TooltipProvider>
 *   <App />
 * </TooltipProvider>
 * ```
 */
export const TooltipProvider: React.FC<TooltipProviderProps> = ({
  delayDuration = 0, // instant by default
  skipDelayDuration = 300,
  ...props
}) => (
  <TooltipPrimitive.Provider
    delayDuration={delayDuration}
    skipDelayDuration={skipDelayDuration}
    {...props}
  />
);

/* ───────────────────────── Tooltip ───────────────────────── */

type TooltipContentPrimitiveProps = React.ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Content
>;

export interface TooltipProps extends Omit<
  TooltipContentPrimitiveProps,
  "children" | "content"
> {
  /**
   * Tooltip text / content.
   */
  content: React.ReactNode;

  /**
   * Element that triggers the tooltip.
   *
   * Will be wrapped with Radix `Tooltip.Trigger` using `asChild`.
   */
  children: React.ReactNode;

  /**
   * If true, the tooltip is not rendered at all.
   *
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * High-level Tooltip component.
 *
 * Uses Radix under the hood, but exposes a simple prop-based API:
 *
 * ```tsx
 * <Tooltip content="Helpful hint">
 *   <Button>Hover me</Button>
 * </Tooltip>
 * ```
 */
export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  className,
  sideOffset = 4,
  disabled = false,
  ...contentProps
}) => {
  if (disabled || content == null || content === false || content === "") {
    // Preserve valid numeric content (including zero); avoid mounting empty overlays.
    return <>{children}</>;
  }

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>

      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          sideOffset={sideOffset}
          data-slot="tooltip-content"
          className={cn("pm-tooltip-content", className)}
          {...contentProps}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
};

Tooltip.displayName = "Tooltip";

export default Tooltip;
