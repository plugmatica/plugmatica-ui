import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type CellContext,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type Header,
  type PaginationState,
  type Row,
  type SortingState,
  type Table,
  type TableOptions,
  type TableState,
  type Updater,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import * as React from "react";
import { flushSync } from "react-dom";
import {
  ExtensionOwnerProvider,
  ResolvedExtensionRegion,
  resolveExtensionRegionContent,
  useSemanticExtension,
  type SemanticExtensionProps,
} from "../../../extensions";
import { type CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";
import { useUiI18n } from "../../../i18n";
import { ExtensionErrorState } from "../../extension-host";
import {
  useExtensionTableColumns,
  type TableColumnContribution,
} from "./useExtensionTableColumns";
import { EmptyState } from "../../feedback/empty-state/index";
import { ErrorState } from "../../feedback/error-state/index";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../overlay/dropdown-menu/index";
import {
  Button,
  ButtonPrimitive,
  type ButtonProps,
} from "../../ui/button/Button";
import { Checkbox } from "../../ui/checkbox/index";
import { Icons } from "../../ui/icons/index";
import { Skeleton } from "../../ui/skeleton/index";
import {
  DataTableFacetedFilter,
  type DataTableFacetedFilterDefinition,
} from "./DataTableFacetedFilter";
import { DataTableFilterMenu } from "./DataTableFilterMenu";
import { DataTableFilterPanel } from "./DataTableFilterPanel";
import { DataTableFilterRow } from "./DataTableFilterRow";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableToolbar } from "./DataTableToolbar";
import { DataTableViewModeToggle } from "./DataTableViewModeToggle";
export type { TableColumnContribution } from "./useExtensionTableColumns";
import { useRowActionRenderer } from "./useRowActionRenderer";
import type {
  DataTableRowAction,
  DataTableRowActionErrorHandler,
} from "./rowActionModel";
export type {
  DataTableRowAction,
  DataTableRowActionCondition,
  DataTableRowActionErrorHandler,
  DataTableRowActionPreset,
} from "./rowActionModel";
const EMPTY_ROW_ACTIONS: readonly never[] = [];

import { advancedFilterFn, facetedFilterFn } from "./filtering";
import {
  DATA_TABLE_ROW_ACTIONS_COLUMN_ID,
  DATA_TABLE_SELECTION_COLUMN_ID,
  canShowAdvancedFilter,
  isDataTableUtilityColumn,
} from "./columnCapabilities";
import type { DataTableColumnMeta } from "./columnCapabilities";
export type {
  DataTableAdvancedFilterPlacement,
  DataTableColumnMeta,
} from "./columnCapabilities";

/**
 * Visual density of the table rows.
 * @public
 */
export type DataTableDensity = "compact" | "default" | "relaxed";

/** How visible columns consume the available table width. @public */
export type DataTableColumnLayout = "fill" | "content";

/** Grid-line treatment applied to the table body and header. @public */
export type DataTableGridLines = "none" | "horizontal" | "vertical" | "both";

/** Presentation mode for the standard row action region. @public */
export type DataTableRowActionsMode = "inline" | "menu";

/** Primary presentation for the collection body. @public */
export type DataTableViewMode = "table" | "grid";

/** Context supplied to a DataTable-owned grid renderer. @public */
export interface DataTableGridViewContext<TData> {
  /** Rows after the current DataTable sort/filter/pagination model is applied. */
  rows: readonly TData[];
  /** TanStack table instance sharing the same collection state as table view. */
  table: Table<TData>;
  /** Standard semantic owner operations exposed by DataTable. */
  actions: DataTableActions<TData>;
}

export type DataTableActions<TData> = {
  refresh(): Promise<void>;
  exportRows(): Promise<void>;
};

/** Operations with a concrete owner execution point in DataTable. */
const DATA_TABLE_OPERATIONS = [
  "refresh",
  "export",
  "row.select",
  "sort.change",
  "filter.change",
  "pagination.change",
] as const;
const SelectionBusyContext = React.createContext(false);

const DataTableRowActionRendererContext = React.createContext<
  ((row: Row<any>) => React.ReactNode) | null
>(null);

function DataTableRowActionCell<TData>({ row }: CellContext<TData, unknown>) {
  const render = React.useContext(DataTableRowActionRendererContext);
  return render?.(row) ?? null;
}
function SelectionCheckbox(props: React.ComponentProps<typeof Checkbox>) {
  const busy = React.useContext(SelectionBusyContext);
  return <Checkbox {...props} disabled={props.disabled || busy} />;
}

/**
 * Props for {@link DataTable}.
 * @public
 */
export interface DataTableProps<TData>
  extends Partial<Omit<TableOptions<TData>, "getCoreRowModel">>,
    SemanticExtensionProps {
  /**
   * Data to be displayed in the table.
   */
  data: TData[];
  /**
   * Column definitions for the table.
   */
  columns: ColumnDef<TData, any>[];
  /**
   * Optional class name for the outer container.
   */
  className?: string;
  /**
   * Optional class name for the inner table element.
   */
  tableClassName?: string;
  /**
   * Whether to enable row virtualization.
   * Recommended for datasets over 1,000 rows.
   */
  virtualized?: boolean;
  /**
   * Whether to show the selection column.
   */
  showSelection?: boolean;
  /**
   * Whether to enable column reordering.
   */
  enableColumnReordering?: boolean;
  /**
   * Whether to enable column resizing.
   */
  enableColumnResizing?: boolean;
  /**
   * How visible columns consume horizontal space.
   *
   * `fill` treats each column size as a relative preferred weight and expands
   * visible columns to fill spare viewport space. During manual resizing, the
   * nearest eligible ordinary sibling absorbs the inverse width change (right
   * first, then left) while the table still fits the viewport. Existing
   * horizontal overflow is preserved across later drags instead of being paid
   * back by previously resized columns. Utility columns do not absorb automatic
   * fill; row actions remain manually resizable. Column content never defines
   * the resize floor: users may shrink a resizable column below its content and
   * let the cell/header truncate. Only an explicit `minSize` (or a fixed column)
   * constrains how far a column can be resized. `content` preserves column sizes.
   *
   * @defaultValue "fill"
   */
  columnLayout?: DataTableColumnLayout;
  /**
   * Which internal grid lines are shown. The table viewport keeps its own
   * outer border regardless of this setting.
   *
   * @defaultValue "both"
   */
  gridLines?: DataTableGridLines;
  /**
   * Visual density of the rows.
   * @defaultValue "default"
   */
  density?: DataTableDensity;
  /**
   * Whether the table is in a loading state. This is visual state only;
   * DataTable never fetches data itself. When current rows are retained during
   * a background refresh, they stay visible while the table remains aria-busy;
   * loading placeholders are used only when there is no current data.
   */
  loading?: boolean;
  /** Optional content rendered instead of skeleton rows for an empty loading state. */
  loadingState?: React.ReactNode;
  /** Optional content rendered when the backing dataset is empty. */
  emptyState?: React.ReactNode;
  /** Optional content rendered when active filters produce no rows. */
  filteredEmptyState?: React.ReactNode;
  /** Recoverable owner/query error to present inside the table body. */
  error?: Error | null;
  /** Optional custom renderer for the owner/query error state. */
  errorState?: React.ReactNode | ((error: Error) => React.ReactNode);
  /** Domain-specific placeholder for the built-in global search control. */
  searchPlaceholder?: string;
  /**
   * Whether to hide the toolbar (search, column visibility).
   */
  hideToolbar?: boolean;
  /**
   * Whether to hide the pagination footer.
   */
  hidePagination?: boolean;
  /**
   * Whether to enable the persistent filter row under the header.
   */
  enableFilterRow?: boolean;
  /** Optional owner refresh operation exposed to table hooks/contributions. */
  onRefresh?: () => unknown | Promise<unknown>;
  /** Optional owner export operation exposed to table hooks/contributions. */
  onExport?: (rows: readonly TData[]) => unknown | Promise<unknown>;
  /** Called after the row.select extension pipeline allows the selection. */
  onRowSelect?: (row: TData, selected: boolean) => unknown | Promise<unknown>;
  /**
   * Declarative faceted filters owned by the table. Filters marked `quick` are
   * promoted into the primary control row (maximum three); every filter stays
   * available from the dedicated Filters sheet. This prevents large filter
   * sets from wrapping or introducing a horizontal toolbar scrollbar.
   */
  facetedFilters?: readonly DataTableFacetedFilterDefinition[];
  /**
   * Optional owner toolbar actions. This region is for actions, not filter
   * controls. Filters should use `facetedFilters` so DataTable can keep the
   * control row bounded and move the complete filter set into its filter sheet.
   * The second argument exposes owner table operations so actions can enter the
   * same operation-hook pipeline. When `hideToolbar` is true, owner/extension
   * actions still render without the built-in search/view controls.
   */
  renderCustomToolbar?: (
    table: Table<TData>,
    actions: DataTableActions<TData>,
  ) => React.ReactNode;
  /**
   * Controlled collection presentation. `grid` is available when
   * `renderGridView` is supplied. Search, facets, sorting and pagination stay
   * owned by the same DataTable instance while presentation changes.
   */
  viewMode?: DataTableViewMode;
  /** Initial presentation for uncontrolled usage. @defaultValue "table" */
  defaultViewMode?: DataTableViewMode;
  /** Called when the built-in presentation switch changes view. */
  onViewModeChange?: (viewMode: DataTableViewMode) => void;
  /**
   * Optional alternate grid presentation for the current DataTable row model.
   * Supplying this enables the built-in table/grid switch in the toolbar.
   */
  renderGridView?: (
    context: DataTableGridViewContext<TData>,
  ) => React.ReactNode;
  /**
   * Declarative owner commands, before legacy renderRowActions and contributed
   * row.actions. Common keys open/view/edit/enable/disable/delete provide
   * translated labels and icons. Use predicates for per-row state; keep keys
   * static so the compiler can preserve action extension contracts.
   */
  rowActions?: readonly DataTableRowAction<TData>[];
  /** Optional notification after a declarative command fails. */
  onRowActionError?: DataTableRowActionErrorHandler<TData>;
  /** Custom owner renderer, after declarative commands and before contributed actions. */
  renderRowActions?: (
    row: TData,
    actions: DataTableActions<TData>,
  ) => React.ReactNode;
  /** Optional header for the owner/contributed row action column. */
  rowActionsHeader?: React.ReactNode;
  /**
   * Presentation for owner and contributed row actions. `menu` keeps an
   * extensible action set behind one compact ellipsis trigger.
   * @defaultValue "inline"
   */
  rowActionsMode?: DataTableRowActionsMode;
  /** Maximum resolved actions shown inline before an overflow menu. Defaults to 3; 0 keeps all actions in the menu. */
  maxInlineActions?: number;
  /**
   * Whether to enable advanced column-specific filtering with operators.
   */
  enableAdvancedFiltering?: boolean;
}

const DraggableHeader = <TData,>({
  header,
  enableColumnReordering,
  enableAdvancedFiltering = false,
  onResizeStart,
}: {
  header: Header<TData, unknown>;
  enableColumnReordering: boolean;
  enableAdvancedFiltering?: boolean;
  onResizeStart?: (columnId: string) => void;
}) => {
  const { t } = useUiI18n();
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: header.column.id,
    disabled:
      !enableColumnReordering ||
      isFixedColumn(header.column) ||
      isDataTableUtilityColumn(header.column),
  });

  const stickySide =
    header.column.id === DATA_TABLE_SELECTION_COLUMN_ID
      ? "left"
      : header.column.id === DATA_TABLE_ROW_ACTIONS_COLUMN_ID
        ? "right"
        : null;
  const style: React.CSSProperties = {
    opacity: isDragging ? 0.5 : 1,
    position: stickySide ? "sticky" : "relative",
    insetInlineStart: stickySide === "left" ? 0 : undefined,
    insetInlineEnd: stickySide === "right" ? 0 : undefined,
    transform: CSS.Translate.toString(transform),
    transition,
    gridColumn: header.colSpan > 1 ? `span ${header.colSpan}` : undefined,
  };
  const isSorted = header.column.getIsSorted();
  const canSort = header.column.getCanSort();
  const canReorder =
    enableColumnReordering &&
    !isFixedColumn(header.column) &&
    !isDataTableUtilityColumn(header.column);
  const canFilter =
    enableAdvancedFiltering && canShowAdvancedFilter(header.column, "header");
  const hasHeaderActions = canReorder || canFilter;
  const toggleSorting = header.column.getToggleSortingHandler();

  return (
    <th
      ref={setNodeRef}
      style={style}
      colSpan={header.colSpan}
      data-column-id={header.column.id}
      data-filtered={header.column.getIsFiltered() ? "true" : undefined}
      data-dragging={isDragging || undefined}
      data-sticky-side={stickySide ?? undefined}
      className={cn(
        "pm-datatable-header-cell",
        isDragging && "bg-muted shadow-sm",
      )}
      aria-sort={
        isSorted === "asc"
          ? "ascending"
          : isSorted === "desc"
            ? "descending"
            : canSort
              ? "none"
              : undefined
      }
    >
      <div className="pm-datatable-header-content">
        {canSort ? (
          <button
            type="button"
            className="pm-datatable-sort-trigger"
            onClick={toggleSorting}
          >
            <span className="pm-datatable-header-label">
              {header.isPlaceholder
                ? null
                : flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
            </span>
            {isSorted && (
              <span className="text-primary shrink-0" aria-hidden="true">
                {isSorted === "asc" ? (
                  <Icons.ArrowUp className="w-3 h-3" />
                ) : (
                  <Icons.ArrowDown className="w-3 h-3" />
                )}
              </span>
            )}
          </button>
        ) : (
          <div className="pm-datatable-header-label">
            {header.isPlaceholder
              ? null
              : flexRender(header.column.columnDef.header, header.getContext())}
          </div>
        )}
        {hasHeaderActions ? (
          <div className="pm-datatable-header-actions">
            {canReorder && (
              <button
                ref={setActivatorNodeRef}
                type="button"
                className="pm-datatable-reorder-handle"
                aria-label={t("table.reorderColumn", {
                  column: header.column.id,
                })}
                {...attributes}
                {...listeners}
              >
                <Icons.GripVertical className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            {canFilter && <DataTableFilterMenu column={header.column} />}
          </div>
        ) : null}
      </div>
      {header.column.getCanResize() && (
        <div
          onMouseDown={(e) => {
            e.stopPropagation();
            onResizeStart?.(header.column.id);
            header.getResizeHandler()(e);
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
            onResizeStart?.(header.column.id);
            header.getResizeHandler()(e);
          }}
          className={cn(
            "pm-datatable-resizer",
            header.column.getIsResizing() && "is-resizing",
          )}
        />
      )}
    </th>
  );
};

const HeaderOverlay = <TData,>({
  header,
}: {
  header: Header<TData, unknown>;
}) => {
  const isSorted = header.column.getIsSorted();
  return (
    <div
      className="pm-datatable-header-overlay"
      style={{ width: header.getSize() }}
      aria-hidden="true"
    >
      <div className="pm-datatable-header-label">
        {flexRender(header.column.columnDef.header, header.getContext())}
      </div>
      {isSorted && (
        <span className="text-primary shrink-0">
          {isSorted === "asc" ? (
            <Icons.ArrowUp className="w-3 h-3" />
          ) : (
            <Icons.ArrowDown className="w-3 h-3" />
          )}
        </span>
      )}
    </div>
  );
};

/**
 * A headless-first, accessible, and performant data table component.
 * Powered by `@tanstack/react-table`.
 *
 * @public
 */
export function DataTable<TData>(forwardedProps: DataTableProps<TData>) {
  const { t } = useUiI18n();
  const {
    __pmExtension: _compiledExtension,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    data,
    columns,
    className,
    tableClassName,
    virtualized = false,
    showSelection = false,
    enableColumnReordering = false,
    enableColumnResizing = true,
    columnLayout = "fill",
    gridLines = "both",
    density = "default",
    loading = false,
    loadingState,
    emptyState,
    filteredEmptyState,
    error,
    errorState,
    searchPlaceholder,
    hideToolbar = false,
    hidePagination = false,
    enableFilterRow = false,
    onRefresh,
    onExport,
    onRowSelect,
    facetedFilters = [],
    renderCustomToolbar,
    viewMode,
    defaultViewMode = "table",
    onViewModeChange,
    renderGridView,
    renderRowActions,
    rowActions = EMPTY_ROW_ACTIONS,
    onRowActionError,
    rowActionsHeader,
    rowActionsMode = "inline",
    maxInlineActions = 3,
    enableAdvancedFiltering = false,
    ...options
  } = forwardedProps as DataTableProps<TData> & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    forwardedProps as DataTableProps<TData> & CompiledExtensionCarrier,
    "table",
  );
  const scope = useSemanticExtension({
    surface: "table",
    extensionKey: runtime.extensionKey,
    component: "DataTable",
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    operations: DATA_TABLE_OPERATIONS,
  });
  const [resolvedViewMode = "table", setResolvedViewMode] =
    useControllableState<DataTableViewMode>({
      value: viewMode,
      defaultValue: defaultViewMode,
      onChange: onViewModeChange,
    });
  const activeViewMode: DataTableViewMode = renderGridView
    ? resolvedViewMode
    : "table";

  const refresh = React.useCallback(async () => {
    await scope.runOperation("refresh", {}, async () => onRefresh?.());
  }, [onRefresh, scope]);
  const exportRows = React.useCallback(async () => {
    await scope.runOperation(
      "export",
      { rows: data as readonly TData[] },
      async ({ rows }) => onExport?.(rows),
    );
  }, [data, onExport, scope]);
  const tableActions = React.useMemo<DataTableActions<TData>>(
    () => ({ refresh, exportRows }),
    [exportRows, refresh],
  );
  const surfacePayload = React.useMemo(
    () => ({ rows: data as readonly TData[], ...tableActions }),
    [data, tableActions],
  );

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [pagination, setPagination] = React.useState<PaginationState>(() => ({
    pageIndex: options.initialState?.pagination?.pageIndex ?? 0,
    pageSize: options.initialState?.pagination?.pageSize ?? 10,
  }));
  const [stateTransitionError, setStateTransitionError] =
    React.useState<Error | null>(null);
  const [rowSelection, setRowSelection] = React.useState({});
  const [selectionPending, setSelectionPending] = React.useState(false);
  const selectionPendingRef = React.useRef(false);
  const [selectionError, setSelectionError] = React.useState<Error | null>(
    null,
  );
  const selectRows = React.useCallback(
    async (rows: Row<TData>[], selected: boolean) => {
      if (selectionPendingRef.current) return;
      selectionPendingRef.current = true;
      setSelectionPending(true);
      setSelectionError(null);
      try {
        // Bulk selection uses the same cancellable lifecycle as an individual row.
        for (const row of rows) {
          if (!row.getCanSelect() || row.getIsSelected() === selected) continue;
          await scope.runOperation(
            "row.select",
            { row: row.original, selected },
            async (resolved) => {
              await onRowSelect?.(resolved.row, resolved.selected);
              row.toggleSelected(resolved.selected);
            },
          );
        }
      } catch (value) {
        setSelectionError(
          value instanceof Error ? value : new Error(String(value)),
        );
      } finally {
        selectionPendingRef.current = false;
        setSelectionPending(false);
      }
    },
    [onRowSelect, scope],
  );
  const runStateTransition = React.useCallback(
    <TState,>(
      operation: "sort.change" | "filter.change" | "pagination.change",
      payload: Record<string, unknown> & { next: TState },
      apply: (next: TState) => void,
    ) => {
      setStateTransitionError(null);
      void scope
        .runOperation(operation, payload, async (resolved) => {
          apply(resolved.next);
        })
        .catch((value: unknown) => {
          setStateTransitionError(
            value instanceof Error ? value : new Error(String(value)),
          );
        });
    },
    [scope],
  );

  const effectiveSorting = options.state?.sorting ?? sorting;
  const effectiveColumnFilters = options.state?.columnFilters ?? columnFilters;
  const effectiveGlobalFilter = options.state?.globalFilter ?? globalFilter;
  const effectivePagination = options.state?.pagination ?? pagination;

  const handleSortingChange = React.useCallback(
    (updater: Updater<SortingState>) => {
      const next = resolveUpdater(updater, effectiveSorting);
      runStateTransition(
        "sort.change",
        { previous: effectiveSorting, next },
        (resolved: SortingState) => {
          if (options.onSortingChange) options.onSortingChange(resolved);
          else setSorting(resolved);
        },
      );
    },
    [effectiveSorting, options.onSortingChange, runStateTransition],
  );

  const handleColumnFiltersChange = React.useCallback(
    (updater: Updater<ColumnFiltersState>) => {
      const next = resolveUpdater(updater, effectiveColumnFilters);
      runStateTransition(
        "filter.change",
        { kind: "columns", previous: effectiveColumnFilters, next },
        (resolved: ColumnFiltersState) => {
          if (options.onColumnFiltersChange)
            options.onColumnFiltersChange(resolved);
          else setColumnFilters(resolved);
        },
      );
    },
    [effectiveColumnFilters, options.onColumnFiltersChange, runStateTransition],
  );

  const handleGlobalFilterChange = React.useCallback(
    (updater: Updater<any>) => {
      const next = resolveUpdater(updater, effectiveGlobalFilter);
      runStateTransition(
        "filter.change",
        { kind: "global", previous: effectiveGlobalFilter, next },
        (resolved: any) => {
          if (options.onGlobalFilterChange)
            options.onGlobalFilterChange(resolved);
          else setGlobalFilter(resolved);
        },
      );
    },
    [effectiveGlobalFilter, options.onGlobalFilterChange, runStateTransition],
  );

  const handlePaginationChange = React.useCallback(
    (updater: Updater<PaginationState>) => {
      const next = resolveUpdater(updater, effectivePagination);
      runStateTransition(
        "pagination.change",
        { previous: effectivePagination, next },
        (resolved: PaginationState) => {
          if (options.onPaginationChange) options.onPaginationChange(resolved);
          else setPagination(resolved);
        },
      );
    },
    [effectivePagination, options.onPaginationChange, runStateTransition],
  );

  const [activeHeader, setActiveHeader] = React.useState<Header<
    TData,
    unknown
  > | null>(null);

  const getOwnerColumnKey = React.useCallback(
    (column: ColumnDef<TData, any>, index: number) =>
      resolveColumnDefinitionId(column) ?? `owner-column-${index + 1}`,
    [],
  );
  const createExtensionColumn = React.useCallback(
    (
      contribution: TableColumnContribution<TData>,
      resolvedKey: string,
    ): ColumnDef<TData, any> => ({
      id: resolvedKey,
      header: contribution.header as ColumnDef<TData, any>["header"],
      size: contribution.size,
      minSize: contribution.minSize,
      maxSize: contribution.maxSize,
      enableSorting: false,
      enableColumnFilter: false,
      cell: ({ row }) => contribution.renderCell(row.original),
    }),
    [],
  );
  const {
    columns: extensibleColumns,
    loading: extensionColumnsLoading,
    error: extensionColumnsError,
  } = useExtensionTableColumns({
    scope,
    rows: data as readonly TData[],
    columns,
    getColumnKey: getOwnerColumnKey,
    createExtensionColumn,
  });

  const declarativeRowActions = useRowActionRenderer(
    rowActions,
    data,
    onRowActionError,
  );

  const inlineActionLimit = Number.isFinite(maxInlineActions)
    ? Math.max(0, Math.floor(maxInlineActions))
    : 3;

  const renderRowActionCell = React.useCallback(
    (row: Row<TData>): React.ReactNode => {
      const payload = {
        row: row.original,
        rows: data as readonly TData[],
      };

      const ownerActions = [
        ...declarativeRowActions.render(row.original, row.id, tableActions),
        renderRowActions ? (
          <React.Fragment key="custom-row-actions">
            {renderRowActions(row.original, tableActions)}
          </React.Fragment>
        ) : null,
      ];

      const content = resolveExtensionRegionContent(
        scope,
        "row.actions",
        payload,
        ownerActions,
      );

      if (!hasRenderableNode(content)) return null;

      if (rowActionsMode === "menu" || inlineActionLimit === 0) {
        return (
          <DataTableRowActionsMenu
            scope={scope}
            content={content}
            label={t("table.actionsForRow", { row: row.id })}
          />
        );
      }

      // Partition the resolved region once, in owner/contribution order.
      // Fragments are transparent; custom components remain a single action.
      const actions = flattenRowActionNodes(content);
      const inline = actions.slice(0, inlineActionLimit);
      const overflow = actions.slice(inlineActionLimit);
      return (
        <ResolvedExtensionRegion
          scope={scope}
          point="row.actions"
          className="pm-datatable-row-actions"
          content={
            <>
              {inline}
              {overflow.length > 0 ? (
                <DataTableRowActionsMenu
                  scope={scope}
                  content={overflow}
                  label={t("table.actionsForRow", { row: row.id })}
                />
              ) : null}
            </>
          }
        />
      );
    },
    [
      data,
      declarativeRowActions.render,
      renderRowActions,
      rowActionsMode,
      inlineActionLimit,
      scope,
      t,
      tableActions,
    ],
  );

  const hasContributedRowActions = React.useMemo(() => {
    if (!scope.enabled || data.length === 0) return false;
    const rows = data as readonly TData[];
    for (const row of rows) {
      if (
        hasRenderableNode(
          scope.render("row.actions", {
            row,
            rows,
          }),
        )
      ) {
        return true;
      }
    }
    return false;
  }, [data, scope]);

  const tableColumns = React.useMemo(() => {
    const nextColumns: ColumnDef<TData, any>[] = [...extensibleColumns];

    if (showSelection) {
      nextColumns.unshift({
        id: DATA_TABLE_SELECTION_COLUMN_ID,
        size: 40,
        minSize: 40,
        maxSize: 40,
        enableResizing: false,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <SelectionCheckbox
            aria-label={t("table.selectAll")}
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            disabled={
              !table.getRowModel().rows.some((row) => row.getCanSelect())
            }
            onCheckedChange={(value) =>
              void selectRows(table.getRowModel().rows, Boolean(value))
            }
          />
        ),
        cell: ({ row }) => (
          <SelectionCheckbox
            aria-label={t("table.selectRow", { row: row.id })}
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={(value) => void selectRows([row], Boolean(value))}
          />
        ),
      });
    }

    if (
      hasContributedRowActions ||
      declarativeRowActions.hasActions ||
      renderRowActions
    ) {
      const estimatedActions =
        declarativeRowActions.maxVisibleActions +
        Number(Boolean(renderRowActions)) +
        Number(hasContributedRowActions);
      nextColumns.push({
        id: DATA_TABLE_ROW_ACTIONS_COLUMN_ID,
        // Estimate from visible owner commands and allow space for an overflow
        // trigger. Do not measure every rendered row or defeat manual resizing.
        size:
          rowActionsMode === "menu" || inlineActionLimit === 0
            ? 72
            : Math.min(
                320,
                Math.max(
                  112,
                  Math.min(inlineActionLimit, estimatedActions) * 80 +
                    16 +
                    (estimatedActions > inlineActionLimit ? 32 : 0),
                ),
              ),
        minSize: 56,
        enableSorting: false,
        enableColumnFilter: false,
        enableHiding: false,
        header: () =>
          renderRowActions || declarativeRowActions.hasActions ? (
            (rowActionsHeader ?? t("labels.actions"))
          ) : (
            <span className="sr-only">{t("labels.actions")}</span>
          ),
        cell: DataTableRowActionCell,
      });
    }

    const facetedColumnIds = new Set(
      facetedFilters.map((filter) => filter.columnId),
    );

    return applyOwnedFilterFunctions(
      nextColumns,
      facetedColumnIds,
      enableAdvancedFiltering,
    );
  }, [
    data,
    enableAdvancedFiltering,
    extensibleColumns,
    facetedFilters,
    hasContributedRowActions,
    declarativeRowActions.render,
    declarativeRowActions.hasActions,
    renderRowActions,
    rowActionsHeader,
    rowActionsMode,
    inlineActionLimit,
    declarativeRowActions.maxVisibleActions,
    scope,
    showSelection,
    t,
    tableActions,
  ]);

  const [columnOrder, setColumnOrder] = React.useState<ColumnOrderState>(() =>
    resolveColumnOrder(tableColumns),
  );

  React.useEffect(() => {
    const available = resolveColumnOrder(tableColumns);
    setColumnOrder((previous) => {
      const retained = previous.filter((id) => available.includes(id));
      const next = [
        ...retained,
        ...available.filter((id) => !retained.includes(id)),
      ];
      return next.length === previous.length &&
        next.every((id, index) => id === previous[index])
        ? previous
        : next;
    });
  }, [tableColumns]);

  // Remote totals can lag behind a loaded page. Keep TanStack's count and
  // the shared Pagination footer consistent with the records actually present.
  // An explicit pageCount (including -1 for unknown totals) stays authoritative.
  const effectiveRowCount =
    options.manualPagination &&
    options.pageCount == null &&
    options.rowCount != null &&
    data.length > 0
      ? Math.max(
          options.rowCount,
          effectivePagination.pageIndex * effectivePagination.pageSize +
            data.length,
        )
      : options.rowCount;

  const table = useReactTable({
    ...options,
    rowCount: effectiveRowCount,
    data,
    columns: tableColumns,
    state: {
      sorting: effectiveSorting,
      columnFilters: effectiveColumnFilters,
      globalFilter: effectiveGlobalFilter,
      pagination: effectivePagination,
      rowSelection,
      columnOrder,
      ...options.state,
    },
    onSortingChange: handleSortingChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onGlobalFilterChange: handleGlobalFilterChange,
    onPaginationChange: handlePaginationChange,
    onRowSelectionChange: options.onRowSelectionChange ?? setRowSelection,
    onColumnOrderChange: options.onColumnOrderChange ?? setColumnOrder,
    columnResizeMode: options.columnResizeMode ?? "onChange",
    enableColumnResizing,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: options.getSortedRowModel ?? getSortedRowModel(),
    getFilteredRowModel: options.getFilteredRowModel ?? getFilteredRowModel(),
    getPaginationRowModel:
      options.getPaginationRowModel ?? getPaginationRowModel(),
    filterFns: {
      advanced: advancedFilterFn,
      faceted: facetedFilterFn,
      ...options.filterFns,
    },
  });

  const parentRef = React.useRef<HTMLDivElement>(null);
  const [columnFillExpansion, setColumnFillExpansion] = React.useState<
    Record<string, number>
  >({});
  const [hasManualColumnResize, setHasManualColumnResize] =
    React.useState(false);
  const [lastResizedColumnId, setLastResizedColumnId] = React.useState<
    string | null
  >(null);
  // Fill compensation is only allowed to consume overflow that began while the
  // table still fitted the viewport. Once a user has intentionally created a
  // horizontally scrolling table, later column drags must preserve that
  // existing overflow instead of shrinking previously resized columns back
  // toward the viewport width.
  const compensateOverflowRef = React.useRef(true);
  const { rows } = table.getRowModel();
  // Remote collections commonly retain the previous page while the next query
  // is in flight. Keep those rows visible and only use loading placeholders
  // when there is no current data to present. This prevents the table body,
  // column geometry and surrounding controls from flashing on every filter.
  const showLoadingPlaceholder = loading && data.length === 0;
  const selectedTableRows = table.getSelectedRowModel().rows;
  const selectedRows = selectedTableRows.map((row) => row.original);
  const selectionTotal = Math.max(
    selectedRows.length,
    table.options.rowCount ?? table.getFilteredRowModel().rows.length,
  );
  const selectionPayload = {
    selectedRows: selectedRows as readonly TData[],
    rows: data as readonly TData[],
    ...tableActions,
  };

  const visibleLeafColumns = table.getVisibleLeafColumns();
  const visibleLeafColumnsRef = React.useRef(visibleLeafColumns);
  visibleLeafColumnsRef.current = visibleLeafColumns;
  const visibleColumnSizingSignature = visibleLeafColumns
    .map((column) => `${column.id}:${column.getSize()}`)
    .join("|");

  React.useLayoutEffect(() => {
    if (columnLayout !== "fill") {
      setColumnFillExpansion((current) =>
        Object.keys(current).length === 0 ? current : {},
      );
      return;
    }

    // The table viewport is conditionally mounted when DataTable owns an
    // alternate grid presentation. Re-entering table mode creates a new DOM
    // viewport, so fill measurements must be refreshed against that new node.
    // Without view mode in this effect lifecycle, the ResizeObserver remains
    // attached to the detached pre-grid viewport and the concrete column tracks
    // fall back to their base TanStack sizes even though the table shell still
    // spans 100% of the available width.
    if (activeViewMode !== "table") return;

    const viewport = parentRef.current;
    if (!viewport) return;

    const updateExpansion = () => {
      const next = hasManualColumnResize
        ? resolveManualColumnFillExpansion(
            visibleLeafColumnsRef.current,
            viewport.clientWidth,
            lastResizedColumnId,
            compensateOverflowRef.current,
          )
        : resolveColumnFillExpansion(
            visibleLeafColumnsRef.current,
            viewport.clientWidth,
          );
      setColumnFillExpansion((current) =>
        equalColumnExpansion(current, next) ? current : next,
      );
    };

    updateExpansion();

    if (typeof ResizeObserver === "undefined") return;
    let resizeFrame: number | undefined;

    const scheduleExpansionUpdate = () => {
      if (resizeFrame != null) return;
      const apply = () => {
        resizeFrame = undefined;
        updateExpansion();
      };
      resizeFrame =
        typeof window.requestAnimationFrame === "function"
          ? window.requestAnimationFrame(apply)
          : window.setTimeout(apply, 0);
    };

    // Column-fill recalculation writes React state and can therefore change
    // table geometry. Keep those writes outside ResizeObserver's delivery
    // phase to avoid notification loops in dense/responsive layouts.
    const observer = new ResizeObserver(scheduleExpansionUpdate);
    observer.observe(viewport);
    return () => {
      observer.disconnect();
      if (resizeFrame != null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(resizeFrame);
        } else {
          window.clearTimeout(resizeFrame);
        }
      }
    };
  }, [
    activeViewMode,
    columnLayout,
    hasManualColumnResize,
    visibleColumnSizingSignature,
    lastResizedColumnId,
  ]);

  const handleColumnResizeStart = React.useCallback(
    (columnId: string) => {
      const visibleColumns = table.getVisibleLeafColumns();
      const renderedSizing: Record<string, number> = Object.fromEntries(
        visibleColumns.map((column) => [
          column.id,
          resolveRenderedColumnWidth(column, columnLayout, columnFillExpansion),
        ]),
      );
      const renderedWidth = Object.values(renderedSizing).reduce(
        (total, width) => total + width,
        0,
      );
      const viewportWidth = parentRef.current?.clientWidth ?? 0;

      // A drag that starts from an already-overflowing table is independent:
      // do not use historical overflow as negative fill that a sibling must
      // absorb. If the user later shrinks the table below the viewport, positive
      // fill still closes the gap.
      compensateOverflowRef.current =
        viewportWidth <= 0 || renderedWidth <= viewportWidth + 0.25;
      setLastResizedColumnId(columnId);

      if (
        columnLayout === "fill" &&
        Object.keys(columnFillExpansion).length > 0
      ) {
        /*
         * Before a manual resize, materialize the currently rendered tracks into
         * TanStack's column-sizing state. The next resize therefore starts from
         * exactly what the user sees, including prior fill compensation.
         */
        flushSync(() => {
          table.setColumnSizing((current) => ({
            ...current,
            ...renderedSizing,
          }));
          setColumnFillExpansion({});
          if (!hasManualColumnResize) setHasManualColumnResize(true);
        });
        return;
      }

      if (!hasManualColumnResize) setHasManualColumnResize(true);
    },
    [columnFillExpansion, columnLayout, hasManualColumnResize, table],
  );

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () =>
      /* Match the 13px text and 6px vertical cell padding of the enterprise
       * default; the prior 45px estimate made virtual rows over-scroll. */
      density === "compact" ? 32 : density === "relaxed" ? 55 : 36,
    overscan: 10,
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  // TanStack caches measured heights. A density switch changes cell padding,
  // so discard the previous measurements before calculating the next window.
  React.useLayoutEffect(() => {
    if (virtualized && activeViewMode === "table") rowVirtualizer.measure();
  }, [activeViewMode, density, rowVirtualizer, virtualized]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const header = table
      .getHeaderGroups()
      .flatMap((g) => g.headers)
      .find((h) => h.column.id === active.id);
    if (header) setActiveHeader(header);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      table.setColumnOrder((items) => {
        const oldIndex = items.indexOf(String(active.id));
        const newIndex = items.indexOf(String(over.id));
        if (oldIndex < 0 || newIndex < 0) {
          return items;
        }
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    setActiveHeader(null);
  }

  const tableLayoutStyle = resolveTableLayoutStyle(
    visibleLeafColumns,
    columnLayout,
    columnFillExpansion,
  );
  const ownerToolbarActions = renderCustomToolbar?.(table, tableActions);
  const extensionToolbarActions = scope.render(
    "toolbar.actions",
    surfacePayload,
  );
  const hasToolbarActions =
    hasRenderableNode(ownerToolbarActions) ||
    hasRenderableNode(extensionToolbarActions);
  const facetedFilterColumnIds = new Set(
    facetedFilters.map((filter) => filter.columnId),
  );
  const quickFacetedFilters = facetedFilters
    .filter(
      (filter) => filter.quick && Boolean(table.getColumn(filter.columnId)),
    )
    .slice(0, 3);
  const hasFilterControls =
    facetedFilters.some((filter) =>
      Boolean(table.getColumn(filter.columnId)),
    ) || enableAdvancedFiltering;

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <SelectionBusyContext.Provider value={selectionPending || loading}>
        <div
          className={cn(
            "pm-datatable-container pm-datatable-main-container",
            className,
          )}
          data-density={density}
          data-view-mode={activeViewMode}
          data-virtualized={virtualized ? "true" : "false"}
          data-column-layout={columnLayout}
          data-horizontal-lines={
            gridLines === "horizontal" || gridLines === "both"
              ? "true"
              : "false"
          }
          data-vertical-lines={
            gridLines === "vertical" || gridLines === "both" ? "true" : "false"
          }
          aria-busy={
            loading || extensionColumnsLoading || selectionPending || undefined
          }
          {...scope.dataAttributes}
        >
          {declarativeRowActions.error ? (
            <ErrorState
              role="alert"
              title={t("states.requestFailed")}
              description={t("states.errorHelp")}
            />
          ) : null}
          {selectionError ? (
            <div role="alert">{selectionError.message}</div>
          ) : null}
          {stateTransitionError ? (
            <div role="alert">{stateTransitionError.message}</div>
          ) : null}
          {extensionColumnsError ? (
            <ExtensionErrorState error={extensionColumnsError} />
          ) : null}
          {scope.render("toolbar.before", surfacePayload)}
          {!hideToolbar || hasToolbarActions ? (
            <div className="pm-datatable-controls">
              <DataTableToolbar
                table={table}
                globalFilter={
                  typeof table.getState().globalFilter === "string"
                    ? table.getState().globalFilter
                    : ""
                }
                setGlobalFilter={(value) => table.setGlobalFilter(value)}
                showDefaultControls={!hideToolbar}
                searchPlaceholder={searchPlaceholder}
                quickFilters={
                  !hideToolbar && quickFacetedFilters.length > 0
                    ? quickFacetedFilters.map((filter) => (
                        <DataTableFacetedFilter
                          key={filter.columnId}
                          column={table.getColumn(filter.columnId)}
                          title={filter.title}
                          icon={filter.icon}
                          options={filter.options}
                          search={filter.search}
                          selectionMode={filter.selectionMode}
                        />
                      ))
                    : null
                }
                enableColumnReordering={enableColumnReordering}
                filterControl={
                  !hideToolbar && hasFilterControls ? (
                    <DataTableFilterPanel
                      table={table}
                      facetedFilters={facetedFilters}
                      includeColumnFilters={enableAdvancedFiltering}
                    />
                  ) : null
                }
                viewControl={
                  !hideToolbar && renderGridView ? (
                    <DataTableViewModeToggle
                      value={activeViewMode}
                      onValueChange={setResolvedViewMode}
                    />
                  ) : null
                }
                showViewOptions={activeViewMode === "table"}
              >
                {ownerToolbarActions}
                {extensionToolbarActions}
              </DataTableToolbar>
            </div>
          ) : null}
          {scope.render("toolbar.after", surfacePayload)}
          {selectedRows.length > 0 ? (
            <div className="pm-datatable-selection-bar">
              <div className="pm-datatable-selection-summary">
                {t("table.selected", {
                  selected: selectedRows.length,
                  total: selectionTotal,
                })}
              </div>
              <div className="pm-datatable-selection-actions">
                {scope.render("selection.actions", selectionPayload)}
                <ButtonPrimitive
                  variant="text"
                  size="sm"
                  density="compact"
                  className="pm-datatable-selection-clear"
                  disabled={selectionPending}
                  onClick={() => void selectRows(selectedTableRows, false)}
                >
                  {t("table.clearSelection")}
                </ButtonPrimitive>
              </div>
            </div>
          ) : null}
          {activeViewMode === "grid" && renderGridView ? (
            <div className="pm-datatable-grid-view">
              {error ? (
                typeof errorState === "function" ? (
                  errorState(error)
                ) : (
                  (errorState ?? (
                    <ErrorState
                      title={error.name}
                      description={error.message}
                    />
                  ))
                )
              ) : showLoadingPlaceholder && loadingState ? (
                loadingState
              ) : showLoadingPlaceholder ? (
                <div className="pm-datatable-grid-loading" aria-hidden="true">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton
                      key={index}
                      className="pm-datatable-grid-loading-item"
                    />
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <>
                  {scope.render("empty.before", surfacePayload)}
                  <div className="pm-datatable-empty-container">
                    {hasActiveFilters(table)
                      ? (filteredEmptyState ?? (
                          <EmptyState
                            title={t("table.noMatching")}
                            description={t("table.adjustFilters")}
                            icon={
                              <Icons.Search className="w-10 h-10 text-muted-foreground/50" />
                            }
                            className="pm-datatable-empty-state"
                          />
                        ))
                      : (emptyState ?? (
                          <EmptyState
                            title={t("table.noRecords")}
                            description={t("table.noData")}
                            className="pm-datatable-empty-state"
                          />
                        ))}
                    {scope.render("empty.after", surfacePayload)}
                  </div>
                </>
              ) : (
                renderGridView({
                  rows: rows.map((row) => row.original),
                  table,
                  actions: tableActions,
                })
              )}
            </div>
          ) : (
            <DataTableRowActionRendererContext.Provider
              value={renderRowActionCell}
            >
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToHorizontalAxis]}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveHeader(null)}
              >
                <div
                  ref={parentRef}
                  className="pm-datatable-virtual-viewport pm-datatable-viewport"
                >
                  <table
                    className={cn("pm-datatable", tableClassName)}
                    style={tableLayoutStyle}
                  >
                    <thead className="pm-datatable-header">
                      {table.getHeaderGroups().map((headerGroup) => (
                        <React.Fragment key={headerGroup.id}>
                          <tr className="pm-datatable-row">
                            <SortableContext
                              items={columnOrder}
                              strategy={horizontalListSortingStrategy}
                            >
                              {headerGroup.headers.map((header) => (
                                <DraggableHeader
                                  key={header.id}
                                  header={header}
                                  enableColumnReordering={
                                    enableColumnReordering
                                  }
                                  enableAdvancedFiltering={
                                    enableAdvancedFiltering &&
                                    !facetedFilterColumnIds.has(
                                      header.column.id,
                                    )
                                  }
                                  onResizeStart={handleColumnResizeStart}
                                />
                              ))}
                            </SortableContext>
                          </tr>
                          {enableFilterRow && (
                            <DataTableFilterRow headerGroup={headerGroup} />
                          )}
                        </React.Fragment>
                      ))}
                    </thead>
                    <tbody className="pm-datatable-body">
                      {error ? (
                        <DataTableStateRow
                          columnCount={table.getVisibleLeafColumns().length}
                        >
                          {typeof errorState === "function"
                            ? errorState(error)
                            : (errorState ?? (
                                <ErrorState
                                  title={error.name}
                                  description={error.message}
                                />
                              ))}
                        </DataTableStateRow>
                      ) : showLoadingPlaceholder && loadingState ? (
                        <DataTableStateRow
                          columnCount={table.getVisibleLeafColumns().length}
                        >
                          {loadingState}
                        </DataTableStateRow>
                      ) : showLoadingPlaceholder ? (
                        Array.from({
                          length: Math.max(
                            1,
                            table.getState().pagination.pageSize,
                          ),
                        }).map((_, i) => (
                          <tr
                            key={`loading-${i}`}
                            className="pm-datatable-row"
                            aria-hidden="true"
                          >
                            {table.getVisibleLeafColumns().map((column) => (
                              <td
                                key={column.id}
                                data-column-id={column.id}
                                className="pm-datatable-cell"
                              >
                                <Skeleton className="h-4 w-full" />
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : rows.length === 0 ? (
                        <DataTableStateRow
                          columnCount={table.getVisibleLeafColumns().length}
                        >
                          {scope.render("empty.before", surfacePayload)}
                          <div className="pm-datatable-empty-container">
                            {hasActiveFilters(table)
                              ? (filteredEmptyState ?? (
                                  <EmptyState
                                    title={t("table.noMatching")}
                                    description={t("table.adjustFilters")}
                                    icon={
                                      <Icons.Search className="w-10 h-10 text-muted-foreground/50" />
                                    }
                                    className="pm-datatable-empty-state"
                                  />
                                ))
                              : (emptyState ?? (
                                  <EmptyState
                                    title={t("table.noRecords")}
                                    description={t("table.noData")}
                                    className="pm-datatable-empty-state"
                                  />
                                ))}
                            {scope.render("empty.after", surfacePayload)}
                          </div>
                        </DataTableStateRow>
                      ) : virtualized ? (
                        <>
                          {rowVirtualizer.getVirtualItems()[0]?.start > 0 && (
                            <tr
                              className="pm-datatable-spacer-row"
                              aria-hidden="true"
                            >
                              <td
                                className="pm-datatable-spacer-cell"
                                colSpan={table.getVisibleLeafColumns().length}
                                style={{
                                  height:
                                    rowVirtualizer.getVirtualItems()[0].start,
                                }}
                              />
                            </tr>
                          )}
                          {virtualRows.map((virtualRow) => {
                            const row = rows[virtualRow.index];
                            return (
                              <tr
                                key={row.id}
                                data-index={virtualRow.index}
                                ref={rowVirtualizer.measureElement}
                                className="pm-datatable-row"
                                data-state={
                                  row.getIsSelected() ? "selected" : undefined
                                }
                              >
                                {row.getVisibleCells().map((cell) => (
                                  <td
                                    key={cell.id}
                                    data-column-id={cell.column.id}
                                    className="pm-datatable-cell"
                                  >
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext(),
                                    )}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                          {totalSize -
                            (virtualRows[virtualRows.length - 1]?.end ?? 0) >
                            0 && (
                            <tr
                              className="pm-datatable-spacer-row"
                              aria-hidden="true"
                            >
                              <td
                                className="pm-datatable-spacer-cell"
                                colSpan={table.getVisibleLeafColumns().length}
                                style={{
                                  height:
                                    totalSize -
                                    (virtualRows[virtualRows.length - 1]?.end ??
                                      0),
                                }}
                              />
                            </tr>
                          )}
                        </>
                      ) : (
                        rows.map((row) => (
                          <tr
                            key={row.id}
                            className="pm-datatable-row"
                            data-state={
                              row.getIsSelected() ? "selected" : undefined
                            }
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td
                                key={cell.id}
                                data-column-id={cell.column.id}
                                className="pm-datatable-cell"
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext(),
                                )}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <DragOverlay dropAnimation={null}>
                  {activeHeader ? (
                    <HeaderOverlay header={activeHeader} />
                  ) : null}
                </DragOverlay>
              </DndContext>
            </DataTableRowActionRendererContext.Provider>
          )}
          {scope.render("footer.before", surfacePayload)}
          {!hidePagination && <DataTablePagination table={table} />}
          {scope.render("footer.after", surfacePayload)}
        </div>
      </SelectionBusyContext.Provider>
    </ExtensionOwnerProvider>
  );
}

/** Preserve action identities through transparent arrays and fragments. */
function flattenRowActionNodes(
  content: React.ReactNode,
  prefix = "",
): React.ReactNode[] {
  return React.Children.toArray(content).flatMap((child, index) => {
    if (!hasRenderableNode(child)) return [];
    const key = `${prefix}/${React.isValidElement(child) ? (child.key ?? index) : index}`;
    if (
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      child.type === React.Fragment
    ) {
      return flattenRowActionNodes(child.props.children, key);
    }
    return [<React.Fragment key={key}>{child}</React.Fragment>];
  });
}

function DataTableRowActionsMenu({
  scope,
  content,
  label,
}: {
  scope: React.ComponentProps<typeof ResolvedExtensionRegion>["scope"];
  content: React.ReactNode;
  label: string;
}) {
  const [open, setOpen] = React.useState(false);
  const closeMenu = React.useCallback(() => setOpen(false), []);

  return (
    // Row commands can open a Dialog or Sheet during menu selection. A modal
    // menu and modal editor can overlap while Radix restores body pointer
    // events, leaving the application locked after both overlays close.
    // The editor owns modal interaction blocking; the command menu does not.
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <ButtonPrimitive
          variant="outlined"
          size="sm"
          leading={<Icons.Ellipsis aria-hidden="true" />}
          aria-label={label}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="pm-datatable-row-actions-menu"
      >
        <ResolvedExtensionRegion
          scope={scope}
          point="row.actions"
          as={DropdownMenuGroup}
          className="pm-datatable-row-actions-menu-items"
          content={adaptRowActionsToMenuItems(content, closeMenu)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function adaptRowActionsToMenuItems(
  content: React.ReactNode,
  onActionComplete: () => void,
): React.ReactNode {
  return React.Children.map(content, (child) => {
    if (child == null || typeof child === "boolean") return null;

    if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      if (child.type === React.Fragment) {
        return adaptRowActionsToMenuItems(
          child.props.children,
          onActionComplete,
        );
      }
      if (child.type === DropdownMenuItem) return child;

      const actionProps = child.props as {
        disabled?: boolean;
        color?: string;
        destructive?: boolean;
        "aria-disabled"?: boolean | "true" | "false";
      };
      let action: React.ReactElement = child;

      if (child.type === Button) {
        const button = child as React.ReactElement<ButtonProps>;
        action = React.cloneElement(button, {
          justify: "start",
          multiline: true,
          onActionResult: (result) => {
            try {
              button.props.onActionResult?.(result);
            } finally {
              // Complete the semantic operation before unmounting its owner.
              onActionComplete();
            }
          },
        });
      }

      return (
        <DropdownMenuItem
          asChild
          disabled={
            actionProps.disabled ||
            actionProps["aria-disabled"] === true ||
            actionProps["aria-disabled"] === "true"
          }
          destructive={
            actionProps.destructive === true ||
            actionProps.color === "destructive"
          }
        >
          {action}
        </DropdownMenuItem>
      );
    }

    return <DropdownMenuItem disabled>{child}</DropdownMenuItem>;
  });
}

function DataTableStateRow({
  columnCount,
  children,
}: {
  columnCount: number;
  children: React.ReactNode;
}) {
  return (
    <tr className="pm-datatable-empty-row">
      <td
        colSpan={columnCount}
        className="pm-datatable-cell pm-datatable-state-cell min-h-40 flex items-center justify-center border-none"
      >
        {children}
      </td>
    </tr>
  );
}

function resolveUpdater<TState>(
  updater: Updater<TState>,
  previous: TState,
): TState {
  return typeof updater === "function"
    ? (updater as (value: TState) => TState)(previous)
    : updater;
}

function hasActiveFilters<TData>(table: Table<TData>): boolean {
  const state = table.getState();
  const globalFilter = state.globalFilter;
  return (
    state.columnFilters.length > 0 ||
    (typeof globalFilter === "string"
      ? globalFilter.trim().length > 0
      : globalFilter != null)
  );
}

function resolveColumnDefinitionId<TData>(
  column: ColumnDef<TData, any>,
): string | null {
  if (column.id) return column.id;
  if ("accessorKey" in column && column.accessorKey != null) {
    return String(column.accessorKey);
  }
  if (typeof column.header === "string") return column.header;
  return null;
}

function applyOwnedFilterFunctions<TData>(
  columns: ColumnDef<TData, any>[],
  facetedColumnIds: ReadonlySet<string>,
  enableAdvancedFiltering: boolean,
): ColumnDef<TData, any>[] {
  return columns.map((column) => {
    if ("columns" in column && Array.isArray(column.columns)) {
      return {
        ...column,
        columns: applyOwnedFilterFunctions(
          column.columns,
          facetedColumnIds,
          enableAdvancedFiltering,
        ),
      };
    }

    const columnId = resolveColumnDefinitionId(column);
    const columnMeta = column.meta as DataTableColumnMeta | undefined;
    if (
      !columnId ||
      columnId === DATA_TABLE_SELECTION_COLUMN_ID ||
      columnId === DATA_TABLE_ROW_ACTIONS_COLUMN_ID ||
      columnMeta?.utility === true ||
      column.enableColumnFilter === false
    ) {
      return column;
    }

    if (facetedColumnIds.has(columnId)) {
      return { ...column, filterFn: facetedFilterFn };
    }

    if (enableAdvancedFiltering) {
      return { ...column, filterFn: advancedFilterFn };
    }

    return column;
  });
}

function resolveColumnOrder<TData>(
  columns: ColumnDef<TData, any>[],
): ColumnOrderState {
  return columns
    .map(resolveColumnDefinitionId)
    .filter((columnId): columnId is string => Boolean(columnId));
}

type DataTableLayoutStyle = React.CSSProperties & {
  "--pm-datatable-columns": string;
};

function resolveTableLayoutStyle<TData>(
  columns: Column<TData, unknown>[],
  layout: DataTableColumnLayout,
  fillExpansion: Readonly<Record<string, number>>,
): DataTableLayoutStyle {
  const widths = columns.map((column) =>
    resolveRenderedColumnWidth(column, layout, fillExpansion),
  );
  const width = widths.reduce((total, columnWidth) => total + columnWidth, 0);

  return {
    "--pm-datatable-columns":
      widths.map((columnWidth) => `${columnWidth}px`).join(" ") ||
      "minmax(0, 1fr)",
    /*
     * Every visible column owns a concrete pixel track. This is important for
     * resizing: changing one TanStack column size grows/shrinks only that
     * column instead of recalculating sibling `fr` tracks. In fill mode the
     * initial spare viewport width is distributed proportionally. After manual
     * resizing, spare width is assigned to the trailing flexible data column so
     * the table continues to meet the viewport edge while fixed utility columns
     * remain compact. If the explicit column sizes exceed the viewport, the
     * table grows horizontally and the viewport scrolls normally.
     */
    width: layout === "fill" ? `max(100%, ${width}px)` : `${width}px`,
    minWidth: `${width}px`,
    maxWidth: "none",
  };
}

function resolveRenderedColumnWidth<TData>(
  column: Column<TData, unknown>,
  layout: DataTableColumnLayout,
  fillExpansion: Readonly<Record<string, number>>,
): number {
  // TanStack already clamps getSize() to the column definition's minSize/maxSize.
  // Do not add a second visual minimum here: doing so makes resizing appear to
  // stop even though the column sizing state continues changing underneath.
  const base = Math.max(1, column.getSize());
  if (
    layout !== "fill" ||
    isFixedColumn(column) ||
    isDataTableUtilityColumn(column)
  ) {
    return base;
  }
  return base + (fillExpansion[column.id] ?? 0);
}

function resolveColumnFillExpansion<TData>(
  columns: Column<TData, unknown>[],
  viewportWidth: number,
): Record<string, number> {
  if (viewportWidth <= 0) return {};

  const flexible = columns.filter(
    (column) => !isFixedColumn(column) && !isDataTableUtilityColumn(column),
  );
  if (flexible.length === 0) return {};

  const baseWidths = columns.map((column) => Math.max(1, column.getSize()));
  const totalBaseWidth = baseWidths.reduce((total, width) => total + width, 0);
  const spareWidth = viewportWidth - totalBaseWidth;
  if (spareWidth <= 0) return {};

  const flexibleBaseWidth = flexible.reduce(
    (total, column) => total + Math.max(1, column.getSize()),
    0,
  );
  if (flexibleBaseWidth <= 0) return {};

  return Object.fromEntries(
    flexible.map((column) => {
      const base = Math.max(1, column.getSize());
      return [column.id, (spareWidth * base) / flexibleBaseWidth];
    }),
  );
}

function resolveManualColumnFillExpansion<TData>(
  columns: Column<TData, unknown>[],
  viewportWidth: number,
  resizedColumnId: string | null,
  compensateOverflow: boolean,
): Record<string, number> {
  if (viewportWidth <= 0) return {};

  const totalBaseWidth = columns.reduce(
    (total, column) => total + Math.max(1, column.getSize()),
    0,
  );
  let remaining = viewportWidth - totalBaseWidth;
  if (Math.abs(remaining) < 0.25) return {};

  // Positive remaining space must always be filled. Negative remaining space is
  // only compensated when this drag began from a table that still fitted the
  // viewport. If the drag began while horizontal scrolling already existed,
  // leave prior column widths untouched and preserve that intentional overflow.
  if (remaining < 0 && !compensateOverflow) return {};

  const resizedIndex = resizedColumnId
    ? columns.findIndex((column) => column.id === resizedColumnId)
    : -1;

  const candidates = resolveResizeCompanionColumns(columns, resizedIndex);
  if (candidates.length === 0) return {};

  const expansion: Record<string, number> = {};
  for (const column of candidates) {
    if (Math.abs(remaining) < 0.25) break;

    const base = Math.max(1, column.getSize());
    const minSize = Math.max(1, column.columnDef.minSize ?? 20);
    const maxSize = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;
    const lowerBound = minSize - base;
    const upperBound = maxSize - base;
    const applied = Math.min(upperBound, Math.max(lowerBound, remaining));

    if (Math.abs(applied) < 0.25) continue;
    expansion[column.id] = applied;
    remaining -= applied;
  }

  return expansion;
}

function resolveResizeCompanionColumns<TData>(
  columns: Column<TData, unknown>[],
  resizedIndex: number,
): Column<TData, unknown>[] {
  const isEligible = (column: Column<TData, unknown>) =>
    !isFixedColumn(column) &&
    !isDataTableUtilityColumn(column) &&
    column.getCanResize();

  if (resizedIndex < 0) {
    return [...columns].reverse().filter(isEligible);
  }

  // Prefer the nearest eligible column to the right so the dragged column's
  // left edge stays fixed, which matches a normal right-edge resize gesture.
  // If the resize target is the final ordinary column (or the next column is a
  // fixed utility column such as Actions), walk left instead. This is what lets
  // the penultimate and final data columns resize without the fill algorithm
  // cancelling their width change.
  const right = columns.slice(resizedIndex + 1).filter(isEligible);
  const left = columns.slice(0, resizedIndex).reverse().filter(isEligible);
  return [...right, ...left];
}

function equalColumnExpansion(
  current: Readonly<Record<string, number>>,
  next: Readonly<Record<string, number>>,
): boolean {
  const currentKeys = Object.keys(current);
  const nextKeys = Object.keys(next);
  if (currentKeys.length !== nextKeys.length) return false;
  return nextKeys.every(
    (key) => Math.abs((current[key] ?? 0) - (next[key] ?? 0)) < 0.25,
  );
}

function isFixedColumn<TData>(column: Column<TData, unknown>): boolean {
  const definition = column.columnDef;
  return (
    column.id === DATA_TABLE_SELECTION_COLUMN_ID ||
    (definition.minSize != null &&
      definition.maxSize != null &&
      definition.minSize === definition.maxSize)
  );
}

DataTable.displayName = "DataTable";
