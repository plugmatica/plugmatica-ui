import { DataTable } from "@plugmatica/ui-kit";
import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import { useState } from "react";

const rows = [
  { id: "CUS-001", name: "Northwind", status: "Active" },
  { id: "CUS-002", name: "Contoso", status: "On hold" },
  { id: "CUS-003", name: "Adventure Works", status: "Active" },
  { id: "CUS-004", name: "Fabrikam", status: "Inactive" },
];
const columns = [
  { accessorKey: "name", header: "Customer" },
  { accessorKey: "status", header: "Status" },
];

export default function DataTableControlledStateDemo() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 2,
  });

  return (
    <DataTable
      data={rows}
      columns={columns}
      enableFilterRow
      state={{ sorting, columnFilters, pagination }}
      onSortingChange={setSorting}
      onColumnFiltersChange={setColumnFilters}
      onPaginationChange={setPagination}
    />
  );
}
