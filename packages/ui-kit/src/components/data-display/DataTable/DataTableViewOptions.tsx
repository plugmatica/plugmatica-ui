import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Column, type Table } from "@tanstack/react-table";
import { Settings2 } from "lucide-react";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../overlay/popover/index";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Checkbox } from "../../ui/checkbox/index";
import { Icons } from "../../ui/icons/index";
import { isDataTableUtilityColumn } from "./columnCapabilities";
import { reorderDataTableColumns } from "./columnReordering";

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>;
  enableColumnReordering?: boolean;
}

function resolveColumnVisibilityLabel<TData>(
  column: Column<TData, unknown>,
): string {
  const meta = column.columnDef.meta as { label?: unknown } | undefined;
  if (typeof meta?.label === "string" && meta.label.trim()) {
    return meta.label.trim();
  }

  if (
    typeof column.columnDef.header === "string" &&
    column.columnDef.header.trim()
  ) {
    return column.columnDef.header.trim();
  }

  return column.id;
}

function isColumnReorderable<TData>(column: Column<TData, unknown>): boolean {
  const definition = column.columnDef;
  return (
    !isDataTableUtilityColumn(column) &&
    !(
      definition.minSize != null &&
      definition.maxSize != null &&
      definition.minSize === definition.maxSize
    )
  );
}

function SortableColumnOption<TData>({
  column,
  canReorder,
}: {
  column: Column<TData, unknown>;
  canReorder: boolean;
}) {
  const { t } = useUiI18n();
  const label = resolveColumnVisibilityLabel(column);
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: column.id,
    disabled: !canReorder,
  });

  return (
    <div
      ref={setNodeRef}
      className="pm-datatable-column-option"
      data-dragging={isDragging || undefined}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
    >
      <label className="pm-datatable-column-option-visibility">
        <Checkbox
          checked={column.getIsVisible()}
          disabled={!column.getCanHide()}
          onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
          aria-label={label}
        />
        <span className="pm-datatable-column-option-label">{label}</span>
      </label>
      {canReorder ? (
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="pm-datatable-column-option-reorder"
          aria-label={t("table.reorderColumn", { column: label })}
          {...attributes}
          {...listeners}
        >
          <Icons.GripVertical aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function DataTableViewOptions<TData>({
  table,
  enableColumnReordering = false,
}: DataTableViewOptionsProps<TData>) {
  const { t } = useUiI18n();
  const columns = table
    .getAllLeafColumns()
    .filter(
      (column) =>
        typeof column.accessorFn !== "undefined" &&
        !isDataTableUtilityColumn(column),
    );
  const sortableIds = columns.map((column) => column.id);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const activeId = String(event.active.id);
      const overId = event.over ? String(event.over.id) : null;
      if (!overId || activeId === overId) return;

      const nextOrder = reorderDataTableColumns(
        table.getAllLeafColumns().map((column) => ({
          id: column.id,
          managed:
            typeof column.accessorFn !== "undefined" &&
            !isDataTableUtilityColumn(column),
          reorderable: isColumnReorderable(column),
        })),
        activeId,
        overId,
      );
      if (nextOrder) table.setColumnOrder(nextOrder);
    },
    [table],
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <ButtonPrimitive
          variant="outlined"
          size="sm"
          className="pm-datatable-view-options-trigger"
          leading={
            <Settings2
              className="pm-datatable-view-options-icon"
              aria-hidden="true"
            />
          }
        >
          {t("table.viewOptions")}
        </ButtonPrimitive>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="pm-datatable-view-options-content"
        role="dialog"
        aria-label={t("table.viewOptions")}
      >
        <div className="pm-datatable-column-options-heading">
          {t("table.columns")}
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortableIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="pm-datatable-column-options-list">
              {columns.map((column) => (
                <SortableColumnOption
                  key={column.id}
                  column={column}
                  canReorder={
                    enableColumnReordering && isColumnReorderable(column)
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </PopoverContent>
    </Popover>
  );
}
