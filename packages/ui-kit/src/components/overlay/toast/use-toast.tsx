/**
 * High-level toast API built on top of Radix + ui-kit primitives.
 *
 * @category Overlays
 * @sidebar 3
 */

"use client";

import * as React from "react";
import {
  ToastProvider as RadixToastProvider,
  ToastViewport,
  Toast,
  type ToastSize,
  type ToastVariant,
} from "./Toast";

export type { ToastSize, ToastVariant };
export type ToastId = string;

export interface AppToastOptions {
  /**
   * Optional explicit id (otherwise generated).
   */
  id?: ToastId;

  /**
   * Short heading/title for the toast.
   */
  title?: React.ReactNode;

  /**
   * Supporting descriptive text.
   */
  description?: React.ReactNode;

  /**
   * Visual accent and semantic meaning; maps to `data-variant` on the toast.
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
   * Auto-dismiss timeout in milliseconds. Set to 0 to disable auto-dismiss.
   *
   * @defaultValue 5000
   */
  duration?: number;

  /**
   * Optional action elements (e.g. buttons, links).
   */
  actions?: React.ReactNode;

  /**
   * Optional icon to display at the start of the toast.
   */
  icon?: React.ReactNode;

  /**
   * Whether to show the close button.
   *
   * @defaultValue true
   */
  closeButton?: boolean;
}

interface InternalToast extends Required<Omit<AppToastOptions, "id">> {
  id: ToastId;
  open: boolean;
}

/**
 * Context value returned by {@link useToast}.
 */
export interface ToastContextValue {
  /**
   * Queue a new toast notification. Returns the toast id.
   *
   * @param options - Configuration for the toast
   * @returns The unique identifier for this toast
   *
   * @example
   * ```tsx
   * const id = toast({
   *   title: "Success",
   *   description: "Your changes have been saved.",
   *   variant: "success"
   * });
   * ```
   */
  toast: (options: AppToastOptions) => ToastId;

  /**
   * Dismiss a specific toast, or all toasts if id is omitted.
   *
   * @param id - Optional toast id to dismiss. If not provided, dismisses all toasts.
   *
   * @example
   * ```tsx
   * // Dismiss specific toast
   * dismiss(toastId);
   *
   * // Dismiss all toasts
   * dismiss();
   * ```
   */
  dismiss: (id?: ToastId) => void;

  /**
   * Get information about active toasts.
   *
   * @returns Array of active toast information
   */
  toasts: Array<{
    id: ToastId;
    variant: ToastVariant;
    title?: React.ReactNode;
  }>;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/**
 * Access the global toast API.
 *
 * Must be used under {@link AppToastProvider}.
 *
 * @example
 * ```tsx
 * const { toast, dismiss } = useToast();
 *
 * // Show success toast
 * toast({
 *   title: "Saved",
 *   description: "Your changes have been persisted.",
 *   variant: "success",
 * });
 *
 * // Show error toast with actions
 * toast({
 *   title: "Error",
 *   description: "Failed to save changes.",
 *   variant: "destructive",
 *   actions: (
 *     <Button size="sm" onClick={retry}>
 *       Retry
 *     </Button>
 *   )
 * });
 *
 * // Show info toast with custom icon
 * toast({
 *   description: "New update available",
 *   variant: "info",
 *   icon: <Icons.Download className="h-4 w-4" />
 * });
 * ```
 */
export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within <AppToastProvider />");
  }
  return ctx;
}

export interface AppToastProviderProps extends React.ComponentPropsWithoutRef<
  typeof RadixToastProvider
> {
  /**
   * Your application content.
   */
  children: React.ReactNode;

  /**
   * Default auto-dismiss duration in milliseconds for all toasts.
   *
   * @defaultValue 5000
   */
  duration?: number;
}

/**
 * AppToastProvider
 *
 * Wrap your application once at the root to enable toast notifications:
 *
 * ```tsx
 * <AppToastProvider>
 *   <App />
 * </AppToastProvider>
 * ```
 *
 * Then call `useToast()` from any client component to show notifications.
 *
 * @example
 * ```tsx
 * // Basic setup
 * <AppToastProvider>
 *   <YourApp />
 * </AppToastProvider>
 *
 * // With custom default duration
 * <AppToastProvider duration={3000}>
 *   <YourApp />
 * </AppToastProvider>
 * ```
 */
export function AppToastProvider({
  children,
  duration = 5000,
  ...providerProps
}: AppToastProviderProps) {
  const [toasts, setToasts] = React.useState<InternalToast[]>([]);

  const toast = React.useCallback(
    (options: AppToastOptions): ToastId => {
      const id =
        options.id ??
        `toast_${Date.now()}_${Math.random().toString(16).slice(2)}`;

      setToasts((current) => {
        // Avoid duplicates if same id is reused
        const without = current.filter((t) => t.id !== id);
        return [
          ...without,
          {
            id,
            open: true,
            variant: options.variant ?? "default",
            size: options.size ?? "md",
            title: options.title ?? null,
            description: options.description ?? null,
            duration: options.duration ?? duration,
            actions: options.actions ?? null,
            icon: options.icon ?? null,
            closeButton: options.closeButton ?? true,
          } satisfies InternalToast,
        ];
      });

      return id;
    },
    [duration],
  );

  const dismiss = React.useCallback((id?: ToastId) => {
    if (!id) {
      // Close all toasts
      setToasts((current) => current.map((t) => ({ ...t, open: false })));
      return;
    }

    // Close specific toast
    setToasts((current) =>
      current.map((t) => (t.id === id ? { ...t, open: false } : t)),
    );
  }, []);

  const handleOpenChange = React.useCallback((id: ToastId, open: boolean) => {
    if (!open) {
      // When a toast is closed (timeout or user interaction), remove it from state
      setToasts((current) => current.filter((t) => t.id !== id));
    }
  }, []);

  const toastInfo = React.useMemo(
    () =>
      toasts
        .filter((t) => t.open)
        .map((t) => ({
          id: t.id,
          variant: t.variant,
          title: t.title,
        })),
    [toasts],
  );

  const value = React.useMemo<ToastContextValue>(
    () => ({
      toast,
      dismiss,
      toasts: toastInfo,
    }),
    [toast, dismiss, toastInfo],
  );

  return (
    <ToastContext.Provider value={value}>
      <RadixToastProvider duration={duration} {...providerProps}>
        {children}

        {/* Render the active toasts */}
        {toasts.map((t) => (
          <Toast
            key={t.id}
            open={t.open}
            onOpenChange={(open) => handleOpenChange(t.id, open)}
            variant={t.variant}
            size={t.size}
            title={t.title}
            description={t.description}
            duration={t.duration}
            actions={t.actions}
            icon={t.icon}
            closeButton={t.closeButton}
          />
        ))}

        <ToastViewport />
      </RadixToastProvider>
    </ToastContext.Provider>
  );
}
