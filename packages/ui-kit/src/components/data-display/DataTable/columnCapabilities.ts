import type { Column } from "@tanstack/react-table";

export const DATA_TABLE_SELECTION_COLUMN_ID = "select";
export const DATA_TABLE_ROW_ACTIONS_COLUMN_ID = "__pm_extension_row_actions";

/** Where DataTable may expose the advanced operator filter UI for a column. @public */
export type DataTableAdvancedFilterPlacement =
  | "both"
  | "header"
  | "panel"
  | "none";

/** DataTable-specific optional metadata supported on TanStack column definitions. @public */
export interface DataTableColumnMeta {
  /** User-facing label used by DataTable management/filter controls when available. */
  label?: string;
  /**
   * Controls where the advanced operator filter is exposed for this column.
   * Defaults to `both`. Faceted filters still own their configured columns.
   */
  advancedFilterPlacement?: DataTableAdvancedFilterPlacement;
  /** Marks a consumer-defined utility column that should not participate in filtering/fill. */
  utility?: boolean;
}

export function getDataTableColumnMeta<TData>(
  column: Column<TData, unknown>,
): DataTableColumnMeta | undefined {
  return column.columnDef.meta as DataTableColumnMeta | undefined;
}

export function isDataTableUtilityColumn<TData>(
  column: Column<TData, unknown>,
): boolean {
  if (
    column.id === DATA_TABLE_SELECTION_COLUMN_ID ||
    column.id === DATA_TABLE_ROW_ACTIONS_COLUMN_ID
  ) {
    return true;
  }
  return getDataTableColumnMeta(column)?.utility === true;
}

export function advancedFilterPlacementIncludes<TData>(
  column: Column<TData, unknown>,
  placement: "header" | "panel",
): boolean {
  const configured =
    getDataTableColumnMeta(column)?.advancedFilterPlacement ?? "both";
  return configured === "both" || configured === placement;
}

export function canShowAdvancedFilter<TData>(
  column: Column<TData, unknown>,
  placement: "header" | "panel",
): boolean {
  return (
    !isDataTableUtilityColumn(column) &&
    column.getCanFilter() &&
    advancedFilterPlacementIncludes(column, placement)
  );
}
