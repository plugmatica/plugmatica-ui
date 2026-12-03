/**
 * A friendly placeholder block for “no content yet” moments.
 *
 * EmptyState is a composed block (Card-like surface + centered content).
 *
 * @category Feedback
 * @sidebar 3
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import {
  ActionButton,
  assertUniqueStableKeys,
} from "../../ui/button/ActionButton";
import type {
  ActionDefinition,
  ActionHandler,
} from "../../ui/button/ActionDefinition";

export type EmptyStateVariant = "neutral" | "info";
export type EmptyStateSize = "sm" | "md" | "lg";

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Intent styling for the icon/surface. @defaultValue "neutral" */
  variant?: EmptyStateVariant;
  /** Overall spacing size. @defaultValue "md" */
  size?: EmptyStateSize;
  /** Optional illustration or icon. */
  icon?: React.ReactNode;
  /** Primary headline. */
  title?: React.ReactNode;
  /** Optional supporting text. */
  description?: React.ReactNode;

  /**
   * One explicitly ordered collection of semantic actions. Keys stay stable
   * when labels or positions change; hidden actions retain their identities.
   * Unlike ErrorState's known `retry` action, EmptyState requires labels.
   * No action is inserted implicitly.
   */
  actions?: readonly ActionDefinition[];

  /**
   * Legacy single-action slot. Use `actions` for new code.
   * @deprecated Use the ordered `actions` collection.
   */
  primaryAction?: ActionDefinition;
  /**
   * Legacy second-action slot; rendered outlined regardless of its own variant.
   * @deprecated Use the ordered `actions` collection.
   */
  secondaryAction?: ActionDefinition;

  /** Executes structured actions through the standard action lifecycle. */
  onAction?: ActionHandler;

  /**
   * Escape hatch for controls that cannot be represented by ActionDefinition.
   * It renders after all structured actions; it cannot interleave with them.
   */
  actionContent?: React.ReactNode;
}

// Numeric 0 is a valid ReactNode. Keep it visible in icon, text and custom action slots.
// Empty strings, booleans and nullish values do not create empty wrappers.
const hasRenderableContent = (value: React.ReactNode) =>
  value !== null &&
  value !== undefined &&
  typeof value !== "boolean" &&
  value !== "";

/** Root empty state block. */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      variant = "neutral",
      size = "md",
      icon,
      title,
      description,
      actions,
      primaryAction,
      secondaryAction,
      onAction,
      actionContent,
      children,
      ...props
    },
    ref,
  ) => {
    if (
      actions !== undefined &&
      (primaryAction !== undefined || secondaryAction !== undefined)
    ) {
      throw new Error(
        "EmptyState: actions cannot be combined with primaryAction or secondaryAction.",
      );
    }

    // One rendering path; legacy public props are only an input adapter.
    const resolvedActions: readonly ActionDefinition[] = actions ?? [
      ...(primaryAction ? [primaryAction] : []),
      ...(secondaryAction
        ? [{ ...secondaryAction, variant: "outlined" as const }]
        : []),
    ];
    assertUniqueStableKeys(
      resolvedActions.map((action) => action.key),
      "EmptyState",
    );
    for (const action of resolvedActions) {
      if (action.label === undefined) {
        throw new Error(`EmptyState: action '${action.key}' requires a label.`);
      }
    }
    const hasActions =
      resolvedActions.some((action) => !action.hidden) ||
      hasRenderableContent(actionContent);

    return (
      <div
        ref={ref}
        data-slot="empty-state"
        data-variant={variant}
        data-size={size}
        className={cn("pm-empty-state", className)}
        {...props}
      >
        <div data-slot="empty-state-body" className="pm-empty-state-body">
          {hasRenderableContent(icon) && (
            <div
              data-slot="empty-state-icon"
              className="pm-empty-state-icon"
              aria-hidden="true"
            >
              {icon}
            </div>
          )}

          {hasRenderableContent(title) && (
            <div data-slot="empty-state-title" className="pm-empty-state-title">
              {title}
            </div>
          )}

          {hasRenderableContent(description) && (
            <div
              data-slot="empty-state-description"
              className="pm-empty-state-description"
            >
              {description}
            </div>
          )}

          {hasActions && (
            <div
              data-slot="empty-state-actions"
              className="pm-empty-state-actions"
            >
              {resolvedActions.map((action) => (
                <ActionButton
                  key={action.key}
                  definition={action}
                  onAction={onAction}
                />
              ))}
              {actionContent}
            </div>
          )}

          {/* Optional custom body blocks. */}
          {children}
        </div>
      </div>
    );
  },
);
EmptyState.displayName = "EmptyState";

export default EmptyState;
