/**
 * Modal dialog with an explicit, ordered semantic footer action collection.
 *
 * The UI kit owns chrome, action presentation, localization, and dismissal;
 * the calling plugin owns domain actions and validation.
 *
 * @category Overlays
 * @sidebar 1
 */

"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ExtensionOwnerProvider,
  extensionRegionDataAttributes,
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";
import {
  ActionButton,
  assertUniqueStableKeys,
} from "../../ui/button/ActionButton";
import type {
  ActionDefinition,
  ActionHandler,
} from "../../ui/button/ActionDefinition";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Icons } from "../../ui/icons";

export type DialogSize = "sm" | "md" | "lg" | "xl";

/**
 * An explicitly ordered footer action. `key` is stable identity, never position.
 * Standard cancel/save/close/delete actions get labels and visual defaults;
 * every other key must declare a label. No actions are inserted implicitly.
 *
 * `dismiss` defaults to true for cancel/close and false for other keys.
 * Set it to false when Cancel is a domain command rather than dismissal.
 */
export type DialogActionDefinition<TData = unknown> = Omit<
  ActionDefinition<TData>,
  "label" | "order"
> & {
  label?: React.ReactNode;
  dismiss?: boolean;
};

/** Render-only contribution to a dialog's ordered action region. */
export type DialogActionContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  render(): React.ReactNode;
};

export interface DialogProps
  extends Omit<
      React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
      "title" | "onAction"
    >,
    SemanticExtensionProps {
  /** Controlled open state; omit for an uncontrolled dialog with a trigger. */
  open?: boolean;
  /** Called for every permitted dismissal or open-state transition. */
  onOpenChange?: (open: boolean) => void;
  /** Max-width preset. @defaultValue "md" */
  size?: DialogSize;
  /** Visible heading rendered by Radix Title. */
  title?: React.ReactNode;
  /** Screen-reader title when the dialog has no visible heading. */
  accessibleTitle?: React.ReactNode;
  /** Supporting description below the heading. */
  description?: React.ReactNode;
  /** Optional custom header actions. */
  headerActions?: React.ReactNode;
  /**
   * Ordered footer actions. Array order is the visual and DOM order on all
   * viewports. Supply a stable `key` for each action (including hidden ones).
   */
  actions?: readonly DialogActionDefinition[];
  /**
   * Execute a non-dismissive action through the standard `action.click`
   * lifecycle. Cancel and Close request dismissal by default instead.
   */
  onAction?: ActionHandler;
  /** Called when an owner action rejects, after pending state is cleared. */
  onActionError?: (
    error: Error,
    action: Readonly<DialogActionDefinition>,
  ) => void;
  /**
   * Guard all dismissal paths and other footer actions during external work.
   * Async `onAction` promises also guard the dialog automatically.
   */
  busy?: boolean;
  /**
   * Escape hatch for footer content requiring custom focus refs, forms, or
   * other non-ActionDefinition interaction. Mutually exclusive with `actions`.
   */
  footer?: React.ReactNode;
  /** Show the upper-right dismissal control. @defaultValue true */
  closeButton?: boolean;
  /** Accessible label for the upper-right dismissal control. */
  closeButtonLabel?: string;
  /** Element used as the Radix dialog trigger. */
  trigger?: React.ReactNode;
}

/** Modal dialog with stable ordered actions and extension-aware footer. */
export const Dialog = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogProps
>(function Dialog(forwardedProps, ref) {
  const resolved = forwardedProps as DialogProps & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(resolved, "dialog");
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    className,
    size = "md",
    title,
    accessibleTitle,
    description,
    headerActions,
    actions,
    onAction,
    onActionError,
    busy = false,
    footer,
    closeButton = true,
    closeButtonLabel,
    trigger,
    open,
    onOpenChange,
    children,
    onEscapeKeyDown,
    onPointerDownOutside,
    onInteractOutside,
    ...props
  } = resolved;
  const { t } = useUiI18n();
  const scope = useSemanticExtension({
    surface: "dialog",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "Dialog",
  });
  const [pendingKey, setPendingKey] = React.useState<string | null>(null);
  // Retain uncontrolled support: semantic Cancel/Close must close even when no
  // parent onOpenChange callback is supplied.
  const [internalOpen, setInternalOpen] = React.useState(false);
  const executing = React.useRef(false);
  const externallyPending = Boolean(
    busy || actions?.some((action) => action.loading),
  );
  const blocked = externallyPending || pendingKey !== null;
  const blockedRef = React.useRef(blocked);
  blockedRef.current = blocked;

  if (actions !== undefined && footer !== undefined) {
    throw new Error("Dialog: actions and footer are mutually exclusive.");
  }

  const changeOpen = React.useCallback(
    (next: boolean) => {
      if (!next && (blockedRef.current || executing.current)) return;
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );
  const dispatch = React.useCallback<ActionHandler>(
    async (action, payload) => {
      if (blockedRef.current || executing.current) return;
      const definition = action as DialogActionDefinition;
      if (
        definition.dismiss ??
        (action.key === "cancel" || action.key === "close")
      ) {
        changeOpen(false);
        return;
      }
      if (!onAction) return;
      executing.current = true;
      setPendingKey(action.key);
      try {
        return await onAction(action, payload);
      } catch (value) {
        const error = value instanceof Error ? value : new Error(String(value));
        onActionError?.(error, definition);
        throw error;
      } finally {
        executing.current = false;
        setPendingKey(null);
      }
    },
    [changeOpen, onAction, onActionError],
  );

  const declaredActions = actions ?? [];
  assertUniqueStableKeys(
    declaredActions.map((action) => action.key),
    "Dialog",
  );
  const defaults: Record<
    string,
    {
      label: React.ReactNode;
      variant?: ActionDefinition["variant"];
      color?: ActionDefinition["color"];
    }
  > = {
    cancel: { label: t("actions.cancel"), variant: "text" },
    close: { label: t("actions.close"), variant: "text" },
    save: { label: t("actions.save"), color: "primary" },
    delete: { label: t("actions.delete"), color: "destructive" },
  };
  // Hidden owner actions remain *structural* anchors so a contributed action
  // placed before/after one has deterministic ordering as visibility changes.
  const ownerItems = declaredActions.map((action, index) => {
    const standard = defaults[action.key];
    if ((action.label === undefined || action.label === null) && !standard) {
      throw new Error(`Dialog: action '${action.key}' requires a label.`);
    }
    const definition: ActionDefinition = {
      ...action,
      label: action.label ?? standard!.label,
      variant: action.variant ?? standard?.variant,
      color: action.color ?? standard?.color,
      disabled: blocked || action.disabled,
      loading: action.loading || pendingKey === action.key,
    };
    return {
      key: action.key,
      order: (index + 1) * 1000,
      value: action.hidden
        ? null
        : ((
            <ActionButton
              key={action.key}
              definition={definition}
              onAction={dispatch}
            />
          ) as React.ReactNode),
    };
  });
  const payload = React.useMemo(
    () => ({ title, description }),
    [title, description],
  );
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<DialogActionContribution>,
    ) => ({
      key: entry.contribution.key || entry.extensionKey,
      order: entry.contribution.order ?? entry.order,
      placement: entry.contribution.placement,
      value: entry.contribution.render(),
    }),
    [],
  );
  const collection = useExtensionCollection({
    scope,
    point: "actions",
    payload,
    ownerItems,
    toExtensionItem,
  });

  const resolvedCloseButtonLabel = closeButtonLabel ?? t("actions.close");
  const hasHeader = Boolean(title || description || headerActions);
  const hasBody = Boolean(children);
  const hasActionFooter =
    actions !== undefined &&
    (collection.items.some((item) => item.value != null) ||
      collection.loading ||
      Boolean(collection.error));
  const footerContent =
    footer !== undefined ? (
      footer
    ) : hasActionFooter ? (
      <>
        {collection.loading ? <ExtensionLoadingState /> : null}
        {collection.error ? (
          <ExtensionErrorState error={collection.error} />
        ) : null}
        {collection.items.map((item) => (
          <React.Fragment key={`${item.source}:${item.key}`}>
            {item.value}
          </React.Fragment>
        ))}
      </>
    ) : null;

  // Radix otherwise points aria-describedby at an absent Description when the
  // optional description is omitted. A caller-provided ARIA reference wins.
  const descriptionAriaProps =
    !description && props["aria-describedby"] === undefined
      ? { "aria-describedby": undefined }
      : {};

  const dialogContent = (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className="pm-dialog-overlay"
        data-slot="dialog-overlay"
      />
      <ExtensionOwnerProvider owner={scope.owner}>
        <DialogPrimitive.Content
          ref={ref}
          data-slot="dialog-content"
          data-size={size}
          data-has-close={closeButton || undefined}
          data-has-header={hasHeader || undefined}
          className={cn("pm-dialog-content", className)}
          {...props}
          {...descriptionAriaProps}
          {...scope.dataAttributes}
          aria-busy={blocked || undefined}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            if (blocked) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            onPointerDownOutside?.(event);
            if (blocked) event.preventDefault();
          }}
          onInteractOutside={(event) => {
            onInteractOutside?.(event);
            if (blocked) event.preventDefault();
          }}
        >
          {!title && accessibleTitle ? (
            <DialogPrimitive.Title
              className="pm-dialog-accessible-title"
              data-slot="dialog-title"
            >
              {accessibleTitle}
            </DialogPrimitive.Title>
          ) : null}
          {hasHeader && (
            <div data-slot="dialog-header" className="pm-dialog-header">
              <div>
                {title && (
                  <DialogPrimitive.Title
                    data-slot="dialog-title"
                    className="pm-dialog-title"
                  >
                    {title}
                  </DialogPrimitive.Title>
                )}
                {description && (
                  <DialogPrimitive.Description
                    data-slot="dialog-description"
                    className="pm-dialog-description"
                  >
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              {headerActions && (
                <div data-slot="dialog-action" className="pm-dialog-action">
                  {headerActions}
                </div>
              )}
            </div>
          )}
          {hasBody && (
            <div data-slot="dialog-body" className="pm-dialog-body">
              {children}
            </div>
          )}
          {footerContent && (
            <div
              data-slot="dialog-footer"
              className="pm-dialog-footer"
              {...(footer === undefined
                ? extensionRegionDataAttributes(scope, "actions")
                : {})}
            >
              {footerContent}
            </div>
          )}
          {closeButton && (
            <DialogPrimitive.Close asChild>
              <ButtonPrimitive
                variant="text"
                size="sm"
                className="pm-dialog-close"
                aria-label={resolvedCloseButtonLabel}
                leading={<Icons.X />}
                disabled={blocked}
              />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </ExtensionOwnerProvider>
    </DialogPrimitive.Portal>
  );

  return (
    <DialogPrimitive.Root open={open ?? internalOpen} onOpenChange={changeOpen}>
      {trigger ? (
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      ) : null}
      {dialogContent}
    </DialogPrimitive.Root>
  );
});
Dialog.displayName = "Dialog";

export default Dialog;
