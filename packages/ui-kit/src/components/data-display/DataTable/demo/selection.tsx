import { Stack, Typography, DataTable } from "@plugmatica/ui-kit";
import { useState } from "react";
import type { RowSelectionState } from "@tanstack/react-table";
const rows = [
  { id: "CUS-001", name: "Northwind", status: "Active" },
  { id: "CUS-002", name: "Contoso", status: "On hold" },
  { id: "CUS-003", name: "Adventure Works", status: "Active" },
];
const columns = [
  { accessorKey: "name", header: "Customer" },
  { accessorKey: "status", header: "Status" },
];

export default function DataTableSelectionDemo() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const selectedNames = rows
    .filter((row) => rowSelection[row.id])
    .map((row) => row.name);
  return (
    <Stack gap="sm">
      <DataTable
        data={rows}
        columns={columns}
        showSelection
        getRowId={(row) => row.id}
        state={{ rowSelection }}
        onRowSelectionChange={setRowSelection}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Controlled selection:{" "}
        {selectedNames.length ? selectedNames.join(", ") : "none"}
      </Typography.Text>
    </Stack>
  );
}
