import * as React from "react";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import { cn } from "../../../foundations/lib/cn";

export interface CollapsibleProps extends React.ComponentPropsWithoutRef<
  typeof CollapsiblePrimitive.Root
> {
  /**
   * The element that triggers the collapse.
   */
  trigger: React.ReactNode;
  /**
   * Optional className for the trigger container.
   */
  triggerClassName?: string;
  /**
   * Optional className for the content container.
   */
  contentClassName?: string;
}

/**
 * High-level Collapsible component.
 *
 * @example
 * ```tsx
 * <Collapsible trigger={<Button>Toggle</Button>}>
 *   <div className="p-4 border rounded-md">
 *     This content can be expanded or collapsed.
 *   </div>
 * </Collapsible>
 * ```
 */
export const Collapsible = React.forwardRef<
  React.ElementRef<typeof CollapsiblePrimitive.Root>,
  CollapsibleProps
>(
  (
    {
      trigger,
      children,
      className,
      triggerClassName,
      contentClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <CollapsiblePrimitive.Root
        ref={ref}
        className={cn("pm-collapsible", className)}
        {...props}
      >
        <CollapsiblePrimitive.Trigger
          asChild
          className={cn("pm-collapsible-trigger", triggerClassName)}
        >
          {trigger}
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Content
          className={cn("pm-collapsible-content", contentClassName)}
        >
          {children}
        </CollapsiblePrimitive.Content>
      </CollapsiblePrimitive.Root>
    );
  },
);

Collapsible.displayName = "Collapsible";

export default Collapsible;
