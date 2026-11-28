/**
 * Sheet (sliding panel) primitives built on Radix Dialog.
 * @category Overlays
 * @sidebar 5
 */

"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../button/Button";
import { Icons } from "../icons";

/**
 * Side from which the sheet appears.
 */
export type SheetSide = "top" | "right" | "bottom" | "left";

/** Width preset for left/right sheets. */
export type SheetSize = "sm" | "md" | "lg" | "xl";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export interface SheetPortalProps extends DialogPrimitive.DialogPortalProps {
  /**
   * Optional className applied to the wrapper element inside the portal.
   */
  className?: string;
}

/**
 * Portal for sheet content.
 *
 * @public
 */
export function SheetPortal({ className, ...props }: SheetPortalProps) {
  return (
    <DialogPrimitive.Portal {...props}>
      <div
        data-slot="sheet-portal"
        className={cn("pm-sheet-portal", className)}
      >
        {props.children}
      </div>
    </DialogPrimitive.Portal>
  );
}

/**
 * Underlay for the sheet (backdrop).
 *
 * @public
 */
export const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    data-slot="sheet-overlay"
    className={cn("pm-sheet-overlay", className)}
    {...props}
  />
));
SheetOverlay.displayName = "SheetOverlay";

export interface SheetContentProps extends React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  /**
   * Whether to render the standard modal backdrop.
   *
   * Set to false to hide the backdrop. For a genuinely non-modal tooling panel
   * that leaves the underlying application interactive, also pass `modal={false}`
   * to the parent `<Sheet>` root.
   *
   * @defaultValue true
   */
  showOverlay?: boolean;
  /** Optional className applied to the portal wrapper. */
  portalClassName?: string;
  /**
   * Width preset for left/right sheets. Top/bottom sheets ignore this value.
   *
   * @defaultValue "md"
   */
  size?: SheetSize;
  /**
   * Whether to show the standard close button in the top-right corner.
   *
   * @defaultValue false
   */
  closeButton?: boolean;
  /** Custom close button aria label. */
  closeButtonLabel?: string;
  /**
   * Which side the sheet slides from.
   *
   * @defaultValue "right"
   */
  side?: SheetSide;
}

/**
 * Main sheet content surface.
 *
 * @example
 * ```tsx
 * <Sheet>
 *   <SheetTrigger asChild>
 *     <Button>Open sheet</Button>
 *   </SheetTrigger>
 *   <SheetContent side="right" size="lg" closeButton>
 *     <SheetHeader>
 *       <SheetTitle>Create connection</SheetTitle>
 *       <SheetDescription>Configure the reusable connection.</SheetDescription>
 *     </SheetHeader>
 *     <SheetBody><FormFields /></SheetBody>
 *     <SheetFooter><AuthoringActions /></SheetFooter>
 *   </SheetContent>
 * </Sheet>
 * ```
 *
 * @public
 */
export const SheetContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(
  (
    {
      side = "right",
      size = "md",
      showOverlay = true,
      closeButton = false,
      closeButtonLabel,
      portalClassName,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const resolvedCloseButtonLabel = closeButtonLabel ?? t("actions.close");

    return (
      <SheetPortal className={portalClassName}>
        {showOverlay ? <SheetOverlay /> : null}
        <DialogPrimitive.Content
          ref={ref}
          data-slot="sheet-content"
          data-side={side}
          data-size={size}
          data-has-close={closeButton || undefined}
          className={cn("pm-sheet-content", className)}
          {...props}
        >
          {children}
          {closeButton ? (
            <DialogPrimitive.Close asChild>
              <ButtonPrimitive
                variant="text"
                size="sm"
                className="pm-sheet-close"
                aria-label={resolvedCloseButtonLabel}
                leading={<Icons.X />}
              />
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Content>
      </SheetPortal>
    );
  },
);
SheetContent.displayName = "SheetContent";

/**
 * Sheet header (title + description).
 *
 * @public
 */
export const SheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-slot="sheet-header"
    className={cn("pm-sheet-header", className)}
    {...props}
  />
);
SheetHeader.displayName = "SheetHeader";

/**
 * Scrollable sheet body. Header and footer remain visible while long form
 * content scrolls inside this region.
 *
 * @public
 */
export const SheetBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-slot="sheet-body"
    className={cn("pm-sheet-body", className)}
    {...props}
  />
);
SheetBody.displayName = "SheetBody";

/**
 * Sheet footer (actions).
 *
 * @public
 */
export const SheetFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-slot="sheet-footer"
    className={cn("pm-sheet-footer", className)}
    {...props}
  />
);
SheetFooter.displayName = "SheetFooter";

/**
 * Sheet title text.
 *
 * @public
 */
export const SheetTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    data-slot="sheet-title"
    className={cn("pm-sheet-title", className)}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

/**
 * Sheet description text.
 *
 * @public
 */
export const SheetDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    data-slot="sheet-description"
    className={cn("pm-sheet-description", className)}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";
