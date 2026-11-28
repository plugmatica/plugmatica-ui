import type { ReactNode } from "react";

import type { ActionInvocationPayload } from "./createSemanticButton";
import type { ButtonColor, ButtonVariant } from "./Button";

/**
 * Structured description of one user action.
 *
 * The descriptor intentionally contains semantic presentation/state data but
 * no event callback. Execution belongs to the owning component through
 * `onAction`, so the model can later be supplied by a builder, configuration
 * layer, or another declarative source without embedding arbitrary React
 * behaviour in the definition itself.
 *
 * `key` is the stable semantic identity of the action within its owning
 * extension namespace. Keep it stable when labels, order, or presentation
 * change.
 *
 * @public
 */
export interface ActionDefinition<TData = unknown> {
  /** Stable semantic identity within the owning component/surface. */
  key: string;
  /** Optional stable public identity override, for compatible migrations. */
  extension?: string;
  /** Visible action label. */
  label: ReactNode;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Optional trailing content such as a shortcut or state marker. */
  trailing?: ReactNode;
  /** Visual style hint. Containers may deliberately override this. */
  variant?: ButtonVariant;
  /** Semantic colour intent. */
  color?: ButtonColor;
  /** Prevent interaction. */
  disabled?: boolean;
  /** Show the action's loading state and prevent interaction. */
  loading?: boolean;
  /** Omit the action from rendering without changing its stable identity. */
  hidden?: boolean;
  /** Optional accessible name when the visible label is not sufficient. */
  ariaLabel?: string;
  /** Stable ordering hint when used in an ordered semantic collection. */
  order?: number;
  /** Runtime payload forwarded through the Plugmatica action lifecycle. */
  data?: TData;
}

/** Owner-side execution handler for structured actions. @public */
export type ActionHandler<TData = unknown, TResult = unknown> = (
  action: Readonly<ActionDefinition<TData>>,
  payload: ActionInvocationPayload,
) => TResult | Promise<TResult>;
