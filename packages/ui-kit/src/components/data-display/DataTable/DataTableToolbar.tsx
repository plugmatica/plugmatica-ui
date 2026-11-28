import { type Table } from "@tanstack/react-table";
import { Search, X } from "lucide-react";
import * as React from "react";
import { hasRenderableNode } from "../../../foundations/lib/content";
import { useUiI18n } from "../../../i18n";
import { Input } from "../../ui/input/index";
import { DataTableViewOptions } from "./DataTableViewOptions";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  globalFilter?: string;
  setGlobalFilter?: (value: string) => void;
  showDefaultControls?: boolean;
  searchPlaceholder?: string;
  quickFilters?: React.ReactNode;
  filterControl?: React.ReactNode;
  children?: React.ReactNode;
  viewControl?: React.ReactNode;
  showViewOptions?: boolean;
  enableColumnReordering?: boolean;
}

export function DataTableToolbar<TData>({
  table,
  globalFilter,
  setGlobalFilter,
  showDefaultControls = true,
  searchPlaceholder,
  quickFilters,
  filterControl,
  children,
  viewControl,
  showViewOptions = true,
  enableColumnReordering = false,
}: DataTableToolbarProps<TData>) {
  const { t } = useUiI18n();
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const hasActions = hasRenderableNode(children);
  const hasQuickFilters = hasRenderableNode(quickFilters);
  const hasFilterControl = hasRenderableNode(filterControl);
  const hasFilters = hasQuickFilters || hasFilterControl;
  const hasViewControl = hasRenderableNode(viewControl);
  const hasEndControls =
    hasActions || hasViewControl || (showDefaultControls && showViewOptions);
  const hasGlobalFilter = Boolean(globalFilter);

  return (
    <div className="pm-datatable-toolbar">
      <div className="pm-datatable-toolbar-row">
        {showDefaultControls ? (
          <div className="pm-datatable-toolbar-search">
            <Input
              ref={searchInputRef}
              placeholder={searchPlaceholder ?? t("table.filter")}
              aria-label={searchPlaceholder ?? t("table.filter")}
              value={globalFilter ?? ""}
              onChange={(event) => setGlobalFilter?.(event.target.value)}
              suffix={
                !hasGlobalFilter ? (
                  <Search className="h-4 w-4" aria-hidden="true" />
                ) : undefined
              }
              endAction={
                hasGlobalFilter ? (
                  <button
                    type="button"
                    aria-label={t("table.clearSearch")}
                    onClick={() => {
                      setGlobalFilter?.("");
                      // The end action unmounts when search becomes empty.
                      // Restore keyboard focus to the persistent input.
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : undefined
              }
              className="pm-datatable-toolbar-search-input"
            />
          </div>
        ) : null}

        {hasFilters ? (
          <div className="pm-datatable-filter-cluster">
            {hasQuickFilters ? (
              <div className="pm-datatable-quick-filters">{quickFilters}</div>
            ) : null}
            {hasFilterControl ? (
              <div className="pm-datatable-filter-control">{filterControl}</div>
            ) : null}
          </div>
        ) : null}

        {hasEndControls ? (
          <div className="pm-datatable-toolbar-end">
            {hasActions ? (
              <div className="pm-datatable-toolbar-actions">{children}</div>
            ) : null}
            {hasViewControl ? viewControl : null}
            {showDefaultControls && showViewOptions ? (
              <DataTableViewOptions
                table={table}
                enableColumnReordering={enableColumnReordering}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
