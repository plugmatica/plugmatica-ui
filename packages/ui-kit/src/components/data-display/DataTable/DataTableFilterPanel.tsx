import type { Table } from "@tanstack/react-table";
import { Filter, X } from "lucide-react";
import { useUiI18n } from "../../../i18n";
import { Badge } from "../../ui/badge/index";
import { ButtonPrimitive } from "../../ui/button/Button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../ui/sheet/index";
import {
  DataTableFacetedFilter,
  type DataTableFacetedFilterDefinition,
} from "./DataTableFacetedFilter";
import { DataTableFilterMenu } from "./DataTableFilterMenu";
import { canShowAdvancedFilter } from "./columnCapabilities";

interface DataTableFilterPanelProps<TData> {
  table: Table<TData>;
  facetedFilters?: readonly DataTableFacetedFilterDefinition[];
  includeColumnFilters?: boolean;
}

export function DataTableFilterPanel<TData>({
  table,
  facetedFilters = [],
  includeColumnFilters = false,
}: DataTableFilterPanelProps<TData>) {
  const { t } = useUiI18n();
  const activeCount = table.getState().columnFilters.length;
  const availableFacetedFilters = facetedFilters.filter((filter) =>
    Boolean(table.getColumn(filter.columnId)),
  );
  const facetedColumnIds = new Set(
    availableFacetedFilters.map((filter) => filter.columnId),
  );
  const columnFilters = includeColumnFilters
    ? table
        .getAllLeafColumns()
        .filter(
          (column) =>
            !facetedColumnIds.has(column.id) &&
            canShowAdvancedFilter(column, "panel"),
        )
    : [];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <ButtonPrimitive
          variant="outlined"
          size="sm"
          className="pm-datatable-filter-panel-trigger"
          leading={<Filter className="h-4 w-4" aria-hidden="true" />}
          trailing={
            activeCount > 0 ? (
              <Badge className="pm-datatable-filter-panel-count">
                {activeCount}
              </Badge>
            ) : undefined
          }
          data-filtered={activeCount > 0 ? "true" : undefined}
        >
          {t("labels.filters")}
        </ButtonPrimitive>
      </SheetTrigger>
      <SheetContent side="right" className="pm-datatable-filter-panel-content">
        <SheetHeader className="pm-datatable-filter-panel-header">
          <div className="pm-datatable-filter-panel-heading-row">
            <SheetTitle className="pm-datatable-filter-panel-title">
              {t("labels.filters")}
            </SheetTitle>
            {activeCount > 0 ? (
              <ButtonPrimitive
                variant="text"
                size="sm"
                className="pm-datatable-filter-panel-clear"
                onClick={() => table.setColumnFilters([])}
              >
                {t("table.clearAllFilters")}
              </ButtonPrimitive>
            ) : null}
            <SheetClose asChild>
              <ButtonPrimitive
                variant="text"
                size="sm"
                className="pm-datatable-filter-panel-close"
                leading={<X className="h-4 w-4" aria-hidden="true" />}
                aria-label={t("actions.close")}
              />
            </SheetClose>
          </div>
          <SheetDescription className="pm-datatable-filter-panel-description">
            {t("table.filterPanelDescription")}
          </SheetDescription>
        </SheetHeader>

        <div className="pm-datatable-filter-panel-body">
          <div className="pm-datatable-filter-panel-rows">
            {availableFacetedFilters.map((filter) => (
              <DataTableFacetedFilter
                key={filter.columnId}
                column={table.getColumn(filter.columnId)}
                title={filter.title}
                icon={filter.icon}
                options={filter.options}
                search={filter.search}
                selectionMode={filter.selectionMode}
                presentation="panel"
              />
            ))}
            {columnFilters.map((column) => (
              <DataTableFilterMenu
                key={column.id}
                column={column}
                presentation="panel"
              />
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
