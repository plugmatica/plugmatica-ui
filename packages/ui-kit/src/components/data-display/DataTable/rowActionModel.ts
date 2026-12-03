import type * as React from "react";
import type { ButtonColor, ButtonVariant } from "../../ui/button/Button";
import type { DataTableActions } from "./DataTable";

/** Common actions with UI-kit-owned translated labels and icons. @public */
export type DataTableRowActionPreset =
  | "open"
  | "view"
  | "edit"
  | "enable"
  | "disable"
  | "delete";

/** Row-dependent state is evaluated without changing the action's identity. @public */
export type DataTableRowActionCondition<TData> =
  | boolean
  | ((row: TData) => boolean);

type RowActionOptions<TData> = {
  /** Optional existing public action identity; otherwise table + row + key. */
  extension?: string;
  /** Optional legacy instance identity. Defaults to the DataTable row id. */
  instanceKey?: (row: TData) => string;
  /** Optional row-scoped context supplied to this action's extension hooks. */
  extensionContext?: (row: TData) => unknown;
  icon?: React.ReactNode;
  color?: ButtonColor;
  variant?: ButtonVariant;
  ariaLabel?: string | ((row: TData) => string);
  hidden?: DataTableRowActionCondition<TData>;
  disabled?: DataTableRowActionCondition<TData>;
  loading?: DataTableRowActionCondition<TData>;
  /** Owner handler. Return the promise so duplicate writes can be prevented. */
  onSelect(
    row: TData,
    table: DataTableActions<TData>,
  ): unknown | Promise<unknown>;
};

/**
 * Executable row command. Built-in keys need only an onSelect handler. Custom
 * keys require a label. Keys/extension identities must remain static; use
 * hidden/disabled predicates rather than changing keys with row state.
 * @public
 */
export type DataTableRowAction<TData> = RowActionOptions<TData> &
  (
    | {
        key: DataTableRowActionPreset;
        label?: React.ReactNode | ((row: TData) => React.ReactNode);
      }
    | {
        key: string;
        label: React.ReactNode | ((row: TData) => React.ReactNode);
      }
  );

/** Owner notification after an action fails. The table also shows safe feedback. @public */
export type DataTableRowActionErrorHandler<TData> = (
  error: Error,
  action: DataTableRowAction<TData>,
  row: TData,
) => void | Promise<void>;

/** @internal */
export function rowActionCondition<T>(
  condition: DataTableRowActionCondition<T> | undefined,
  row: T,
): boolean {
  return typeof condition === "function" ? condition(row) : condition === true;
}

/** @internal */
export function visibleRowActions<T>(
  actions: readonly DataTableRowAction<T>[],
  row: T,
): DataTableRowAction<T>[] {
  return actions.filter((action) => !rowActionCondition(action.hidden, row));
}

/** @internal Never permit ambiguous React keys or extension identities. */
export function validateRowActions<T>(
  actions: readonly DataTableRowAction<T>[],
): void {
  const keys = new Set<string>();
  const extensions = new Set<string>();
  for (const action of actions) {
    if (
      typeof action.key !== "string" ||
      !action.key.trim() ||
      keys.has(action.key)
    ) {
      throw new Error(
        `DataTable row actions require unique, non-empty keys: '${action.key}'`,
      );
    }
    const extension = action.extension ?? `row.${action.key}`;
    if (
      typeof extension !== "string" ||
      !extension.trim() ||
      extensions.has(extension)
    ) {
      throw new Error(
        `DataTable row actions require unique, non-empty extension identities: '${extension}'`,
      );
    }
    keys.add(action.key);
    extensions.add(extension);
  }
}
