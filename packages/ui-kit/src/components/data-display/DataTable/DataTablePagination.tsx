import { useUiI18n } from "../../../i18n";
import * as React from "react";
import { type Table } from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { ButtonPrimitive } from "../../ui/button/Button";
import { getDataTablePageSizes, getDataTablePageStatus } from "./paginationModel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../ui/select/index";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
}

export function DataTablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const { t } = useUiI18n();
  const pagination = table.getState().pagination;
  const visibleRows = table.getRowModel().rows.length;
  const reportedTotal = table.options.rowCount;
  const total =
    reportedTotal != null
      ? Math.max(
          reportedTotal,
          pagination.pageIndex * pagination.pageSize + visibleRows,
        )
      : table.getFilteredRowModel().rows.length;
  const pageCount =
    table.options.pageCount != null
      ? table.getPageCount()
      : total === 0
        ? 0
        : Math.max(1, Math.ceil(total / pagination.pageSize));
  const pageStatus = getDataTablePageStatus(pagination.pageIndex, pageCount);
  const pageSizeOptions = getDataTablePageSizes(pagination.pageSize);

  return (
    <div className="pm-datatable-pagination">
      <div className="pm-datatable-pagination-controls">
        <div className="pm-datatable-page-size">
          <span className="pm-datatable-page-size-label">
            {t("table.rowsPerPage")}
          </span>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
          >
            <SelectTrigger
              aria-label={t("table.rowsPerPage")}
              size="sm"
              className="pm-datatable-page-size-trigger"
            />
            <SelectContent
              side="top"
              className="pm-datatable-page-size-content"
            >
              {pageSizeOptions.map((pageSize) => (
                <SelectItem
                  key={pageSize}
                  value={`${pageSize}`}
                  className="pm-datatable-page-size-item"
                >
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="pm-datatable-page-status">
          {t("table.page", {
            page: pageStatus.page,
            total: pageStatus.total,
          })}
        </div>
        <div className="pm-datatable-page-actions">
          <ButtonPrimitive
            variant="outlined"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">{t("pagination.first")}</span>
            <ChevronsLeft className="h-4 w-4 pm-datatable-page-nav-icon" aria-hidden="true" />
          </ButtonPrimitive>
          <ButtonPrimitive
            variant="outlined"
            className="h-8 w-8 p-0"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">{t("pagination.previousPage")}</span>
            <ChevronLeft className="h-4 w-4 pm-datatable-page-nav-icon" aria-hidden="true" />
          </ButtonPrimitive>
          <ButtonPrimitive
            variant="outlined"
            className="h-8 w-8 p-0"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">{t("pagination.nextPage")}</span>
            <ChevronRight className="h-4 w-4 pm-datatable-page-nav-icon" aria-hidden="true" />
          </ButtonPrimitive>
          <ButtonPrimitive
            variant="outlined"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => {
              if (pageStatus.known && pageCount > 0) table.setPageIndex(pageCount - 1);
            }}
            disabled={!pageStatus.known || !table.getCanNextPage()}
          >
            <span className="sr-only">{t("pagination.last")}</span>
            <ChevronsRight className="h-4 w-4 pm-datatable-page-nav-icon" aria-hidden="true" />
          </ButtonPrimitive>
        </div>
      </div>
    </div>
  );
}
