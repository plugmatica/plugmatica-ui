import { Stack, Typography, DataTable } from "@plugmatica/ui-kit";
import * as React from "react";
import type { PaginationState } from "@tanstack/react-table";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];

const data = Array.from({ length: 50 }, (_, i) => ({
  id: `${i + 1}`,
  name: `Item ${i + 1}`,
  status: i % 2 === 0 ? "Active" : "Inactive",
}));

export default function DataTablePaginationDemo() {
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  return (
    <Stack gap="sm" fullWidth>
      <Typography.Text as="p" size="sm" color="muted">
        Change page or page size below. The initial 5-row size is deliberately
        nonstandard and remains available in the size selector.
      </Typography.Text>
      <DataTable
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        state={{ pagination }}
        onPaginationChange={setPagination}
        enableColumnReordering
        enableColumnResizing
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Showing page {pagination.pageIndex + 1} with {pagination.pageSize} rows
        per page.
      </Typography.Text>
    </Stack>
  );
}
