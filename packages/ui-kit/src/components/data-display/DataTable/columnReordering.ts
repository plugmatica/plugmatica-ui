/** Preserve fixed utility/locked column slots while sorting movable data columns.
 * This pure transform is intentionally independent of DnD and TanStack runtime state.
 * @internal
 */
export interface DataTableReorderSlot {
  id: string;
  managed: boolean;
  reorderable: boolean;
}

export function reorderDataTableColumns(
  columns: readonly DataTableReorderSlot[],
  activeId: string,
  overId: string,
): string[] | null {
  if (activeId === overId) return null;
  const movable = columns.filter(
    (column) => column.managed && column.reorderable,
  );
  const oldIndex = movable.findIndex((column) => column.id === activeId);
  const newIndex = movable.findIndex((column) => column.id === overId);
  if (oldIndex < 0 || newIndex < 0) return null;
  const shifted = movable.map((column) => column.id);
  shifted.splice(newIndex, 0, ...shifted.splice(oldIndex, 1));
  let index = 0;
  return columns.map((column) =>
    column.managed && column.reorderable ? shifted[index++] : column.id,
  );
}
