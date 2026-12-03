/**
 * ErrorState composes EmptyState with danger intent and optional, explicitly
 * ordered recovery actions. It never inserts Retry unless requested.
 *
 * @category Feedback
 * @sidebar 4
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import type { ActionDefinition } from "../../ui/button/ActionDefinition";
import { Icons } from "../../ui/icons/index";
import { EmptyState, type EmptyStateProps } from "../empty-state/EmptyState";

/** The known Retry action can omit its label; every other action needs one. */
export type ErrorStateActionDefinition =
  | ActionDefinition
  | (Omit<ActionDefinition, "key" | "label"> & {
      key: "retry";
      label?: React.ReactNode;
    });

/** @deprecated Use `actions={[{ key: "retry" }]}`. */
export type ErrorStateRetryAction = Omit<ActionDefinition, "key" | "label"> & {
  /** Stable identity override. Defaults to the known semantic key `retry`. */
  key?: string;
  /** Optional override for the UI-kit-owned Retry label. */
  label?: React.ReactNode;
};

export interface ErrorStateProps
  extends Omit<EmptyStateProps, "variant" | "title" | "actions"> {
  /** Optional custom title. Defaults to "Something went wrong". */
  title?: React.ReactNode;
  /**
   * Ordered actions, including a built-in Retry label for `{ key: "retry" }`.
   * No implicit Retry, no special position: declarations control DOM order.
   */
  actions?: readonly ErrorStateActionDefinition[];
  /**
   * Legacy Retry descriptor, promoted to the first action when no primary
   * action is present. Use `actions` for new code.
   * @deprecated Use the ordered `actions` collection.
   */
  retryAction?: ErrorStateRetryAction;
}

/** Root error state block. */
export const ErrorState = React.forwardRef<HTMLDivElement, ErrorStateProps>(
  (
    {
      className,
      icon = <Icons.TriangleAlert />,
      title,
      description,
      actions,
      primaryAction,
      secondaryAction,
      retryAction,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    if (
      actions !== undefined &&
      (retryAction !== undefined ||
        primaryAction !== undefined ||
        secondaryAction !== undefined)
    ) {
      throw new Error(
        "ErrorState: actions cannot be combined with retryAction, primaryAction or secondaryAction.",
      );
    }

    // Resolve only the known semantic key; custom keys require their own label.
    // Legacy actions follow the same single rendering path as the new collection.
    const legacyPrimary: ActionDefinition | undefined =
      primaryAction ??
      (retryAction
        ? {
            ...retryAction,
            key: retryAction.key ?? "retry",
            label: retryAction.label ?? t("actions.retry"),
          }
        : undefined);
    const legacyActions: readonly ActionDefinition[] = [
      ...(legacyPrimary ? [legacyPrimary] : []),
      ...(secondaryAction
        ? [{ ...secondaryAction, variant: "outlined" as const }]
        : []),
    ];
    const resolvedActions: readonly ActionDefinition[] =
      actions === undefined
        ? legacyActions
        : actions.map(
            (action): ActionDefinition => ({
              ...action,
              label:
                action.key === "retry"
                  ? (action.label ?? t("actions.retry"))
                  : (action as ActionDefinition).label,
            }),
          );

    return (
      <EmptyState
        ref={ref}
        {...props}
        className={cn("pm-error-state", className)}
        variant="neutral" /* Error coloring is driven by CSS preset */
        icon={icon}
        title={title ?? t("error.title")}
        description={description ?? t("error.description")}
        actions={resolvedActions}
        data-slot="error-state"
      />
    );
  },
);
ErrorState.displayName = "ErrorState";

export default ErrorState;
