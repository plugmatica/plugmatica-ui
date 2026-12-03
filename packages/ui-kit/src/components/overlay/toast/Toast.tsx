/**
 * A token-driven, semantic toast component.
 *
 * Prop-based API (title, description, actions, variant, closeButton)
 *
 * @category Overlays
 * @sidebar 3
 */

"use client";

import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Icons } from "../../ui/icons";

export type ToastVariant =
  | "default"
  | "success"
  | "warning"
  | "destructive"
  | "info";

export type ToastSize = "sm" | "md" | "lg";

export interface ToastProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root>,
    "title"
  > {
  /**
   * Visual style and semantic meaning of the toast.
   *
   * @defaultValue "default"
   */
  variant?: ToastVariant;

  /**
   * Size of the toast content area.
   *
   * @defaultValue "md"
   */
  size?: ToastSize;

  /**
   * Optional toast title/heading.
   */
  title?: React.ReactNode;

  /**
   * Optional toast description/message content.
   */
  description?: React.ReactNode;

  /**
   * Optional action elements (e.g. buttons, links).
   */
  actions?: React.ReactNode;

  /**
   * Whether to show the close button.
   *
   * @defaultValue true
   */
  closeButton?: boolean;

  /**
   * Custom close button aria label.
   *
   * @defaultValue "Close"
   */
  closeButtonLabel?: string;

  /**
   * Auto-dismiss timeout in milliseconds. Set to 0 to disable auto-dismiss.
   *
   * @defaultValue 5000
   */
  duration?: number;

  /**
   * Optional icon to display at the start of the toast.
   */
  icon?: React.ReactNode;
}

/**
 * Root toast notification component.
 *
 * Provides background, border, radius, spacing, and typography color
 * via the `.pm-toast` class and design tokens. Handles auto-dismiss timing,
 * accessibility, and user interactions via Radix Toast primitives.
 *
 * The recommended usage is via the prop-based API:
 *
 * ```tsx
 * <Toast
 *   title="Success"
 *   description="Your changes have been saved successfully."
 *   variant="success"
 *   actions={<Button size="sm">View</Button>}
 *   duration={5000}
 * />
 * ```
 *
 * For different variants:
 *
 * ```tsx
 * <Toast
 *   title="Error"
 *   description="Failed to save changes. Please try again."
 *   variant="destructive"
 *   actions={
 *     <Stack direction="row" gap="sm" wrap>
 *       <Button size="sm" variant="outlined">Retry</Button>
 *       <Button size="sm" color="destructive">Dismiss</Button>
 *     </Stack>
 *   }
 * />
 * ```
 *
 * Simple notification without actions:
 *
 * ```tsx
 * <Toast
 *   description="File uploaded successfully"
 *   variant="success"
 *   icon={<Icon name="Check" />}
 * />
 * ```
 */
export const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Root>,
  ToastProps
>(
  (
    {
      className,
      variant = "default",
      size = "md",
      title,
      description,
      actions,
      closeButton = true,
      closeButtonLabel,
      duration = 5000,
      icon,
      children,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const resolvedCloseButtonLabel = closeButtonLabel ?? t("actions.close");
    const hasActions = !!actions;
    const titleNode = title ? (
      <ToastPrimitive.Title data-slot="toast-title" className="pm-toast-title">
        {title}
      </ToastPrimitive.Title>
    ) : null;
    const descriptionNode = description ? (
      <ToastPrimitive.Description
        data-slot="toast-description"
        className="pm-toast-description"
      >
        {description}
      </ToastPrimitive.Description>
    ) : null;
    const actionNode = hasActions ? (
      <div data-slot="toast-actions" className="pm-toast-actions">
        {actions}
      </div>
    ) : null;
    const hasMessage = Boolean(titleNode || descriptionNode);
    const hasDetails =
      hasMessage &&
      Boolean(
        (titleNode && descriptionNode) ||
          React.Children.toArray(children).length ||
          hasActions,
      );

    return (
      <ToastPrimitive.Root
        ref={ref}
        data-slot="toast"
        data-variant={variant}
        data-size={size}
        data-has-close={closeButton}
        data-has-icon={Boolean(icon)}
        data-has-details={hasDetails}
        className={cn("pm-toast", className)}
        duration={duration}
        {...props}
      >
        {icon && (
          <div data-slot="toast-icon" className="pm-toast-icon">
            {icon}
          </div>
        )}

        <div data-slot="toast-content" className="pm-toast-content">
          <div className="pm-toast-primary">
            {titleNode || descriptionNode}
            {!hasMessage && (
              <>
                {children}
                {actionNode}
              </>
            )}
          </div>
          {hasDetails && (
            <div className="pm-toast-details">
              {titleNode && descriptionNode}
              {children}
              {actionNode}
            </div>
          )}
        </div>

        {closeButton && (
          <ToastPrimitive.Close asChild>
            <ButtonPrimitive
              variant="text"
              size="sm"
              className="pm-toast-close"
              aria-label={resolvedCloseButtonLabel}
              leading={<Icons.X />}
            />
          </ToastPrimitive.Close>
        )}
      </ToastPrimitive.Root>
    );
  },
);
Toast.displayName = "Toast";

/**
 * Toast viewport container for positioning toasts.
 */
export const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    data-slot="toast-viewport"
    className={cn("pm-toast-viewport", className)}
    {...props}
  />
));
ToastViewport.displayName = "ToastViewport";

/**
 * Toast provider for managing toast state and timing.
 */
export const ToastProvider = ToastPrimitive.Provider;

export default Toast;
