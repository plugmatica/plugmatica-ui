import { Stack, Typography, Button, DataTable } from "@plugmatica/ui-kit";
import * as React from "react";

const originalRows = [
  { id: "CUS-001", name: "Northwind", status: "Active" },
  { id: "CUS-002", name: "Contoso", status: "On hold" },
  { id: "CUS-003", name: "Adventure Works", status: "Active" },
];
const columns = [
  { accessorKey: "name", header: "Customer" },
  { accessorKey: "status", header: "Status" },
];

export default function DataTableSemanticDemo() {
  const [refreshCount, setRefreshCount] = React.useState(0);
  const rows = React.useMemo(
    () => (refreshCount % 2 === 0 ? originalRows : [...originalRows].reverse()),
    [refreshCount],
  );

  return (
    <Stack gap="sm">
      <DataTable
        extension="customer.list.table"
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRefresh={() => setRefreshCount((count) => count + 1)}
        renderCustomToolbar={(_, actions) => (
          <Button
            size="sm"
            variant="outlined"
            onClick={() => void actions.refresh()}
          >
            Refresh local rows
          </Button>
        )}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Local refreshes: {refreshCount}; latest order: {rows[0]?.name}
      </Typography.Text>
    </Stack>
  );
}
