import { Stack, DataTable } from "@plugmatica/ui-kit";
import type * as React from "react";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
  { header: "Email", accessorKey: "email" },
];

const data = [
  { id: "1", name: "Alice", status: "Active", email: "alice@example.com" },
  { id: "2", name: "Bob", status: "Inactive", email: "bob@example.com" },
  { id: "3", name: "Charlie", status: "Active", email: "charlie@example.com" },
  { id: "4", name: "David", status: "Active", email: "david@example.com" },
];

const App: React.FC = () => (
  <Stack gap="lg" fullWidth>
    <DataTable
      columns={columns}
      data={data}
      showSelection
      enableColumnReordering
      enableColumnResizing
      density="default"
    />
  </Stack>
);

export default App;
