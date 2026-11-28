import * as React from "react";

import {
  useExtensionCollection,
  type SemanticExtensionScope,
  type ExtensionPlacement,
} from "../../../extensions";

export type TableColumnContribution<TRow = unknown> = {
  key: string;
  header: React.ReactNode;
  order?: number;
  placement?: ExtensionPlacement;
  /** Preferred width/weight used by DataTable column layout. */
  size?: number;
  /** Minimum width in pixels. */
  minSize?: number;
  /** Maximum width in pixels. */
  maxSize?: number;
  renderCell(row: TRow): React.ReactNode;
};

export function useExtensionTableColumns<TRow, TColumn>({
  scope,
  rows,
  columns,
  getColumnKey,
  getColumnOrder,
  createExtensionColumn,
}: {
  scope: SemanticExtensionScope;
  rows: readonly TRow[];
  columns: readonly TColumn[];
  getColumnKey(column: TColumn, index: number): string;
  getColumnOrder?(column: TColumn, index: number): number | undefined;
  createExtensionColumn(
    contribution: TableColumnContribution<TRow>,
    resolvedKey: string,
    order: number,
  ): TColumn;
}) {
  // Column contributions are structural. Replacing a page of row data must not
  // restart asynchronous contribution resolution (which also makes the table
  // controls visibly churn during remote filtering). Keep one payload identity
  // for the surface lifetime while exposing the latest rows to the resolver.
  const payloadRef = React.useRef<{ rows: readonly TRow[] }>({ rows });
  payloadRef.current.rows = rows;
  const payload = payloadRef.current;
  const ownerItems = React.useMemo(
    () =>
      columns.map((column, index) => ({
        key: getColumnKey(column, index),
        order: getColumnOrder?.(column, index) ?? (index + 1) * 1000,
        value: column,
      })),
    [columns, getColumnKey, getColumnOrder],
  );
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<
        TableColumnContribution<TRow>
      >,
    ) => {
      const key = entry.contribution.key || entry.extensionKey;
      const order = entry.contribution.order ?? entry.order;
      return {
        key,
        order,
        placement: entry.contribution.placement,
        value: createExtensionColumn(entry.contribution, key, order),
      };
    },
    [createExtensionColumn],
  );
  const collection = useExtensionCollection({
    scope,
    point: "columns",
    payload,
    ownerItems,
    toExtensionItem,
  });

  return {
    columns: collection.items.map((item) => item.value),
    payload,
    loading: collection.loading,
    error: collection.error,
  };
}
