import { Stack, Typography, DataTable } from "@plugmatica/ui-kit";
import type * as React from "react";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];

const data = Array.from({ length: 1000 }, (_, i) => ({
  id: `${i + 1}`,
  name: `Item ${i + 1}`,
  status: i % 2 === 0 ? "Active" : "Inactive",
}));

const App: React.FC = () => (
  <Stack gap="sm" fullWidth>
    <Typography.Text as="p" size="sm" color="muted">
      DataTable with 1,000 rows, virtualization, reordering, and resizing.
    </Typography.Text>
    <DataTable
      columns={columns}
      data={data}
      virtualized
      enableColumnReordering
      enableColumnResizing
    />
  </Stack>
);

export default App;
