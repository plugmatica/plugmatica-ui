import { type Table } from "@tanstack/react-table";
import { Pagination } from "../../navigation/pagination/Pagination";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
}

export function DataTablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination;
  return (
    <Pagination
      className="pm-datatable-pagination"
      variant="compact"
      page={pageIndex + 1}
      pageSize={pageSize}
      pageCount={table.getPageCount()}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      onPageSizeChange={(size) => table.setPageSize(size)}
      showFirstLast
      showPageStatus
      showWhenEmpty
    />
  );
}
