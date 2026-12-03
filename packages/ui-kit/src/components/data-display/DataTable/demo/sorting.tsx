import { Stack, Typography, DataTable } from "@plugmatica/ui-kit";
import type * as React from "react";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];

const data = [
  { id: "1", name: "Apple", status: "Active" },
  { id: "2", name: "Banana", status: "Inactive" },
  { id: "3", name: "Cherry", status: "Active" },
  { id: "4", name: "Date", status: "Inactive" },
];

const App: React.FC = () => (
  <Stack gap="sm" fullWidth>
    <Typography.Text as="p" size="sm" color="muted">
      Click on headers to sort. Drag the handle to reorder columns. Use the
      inputs below headers to filter.
    </Typography.Text>
    <DataTable
      columns={columns}
      data={data}
      enableColumnReordering
      enableColumnResizing
      enableFilterRow
    />
  </Stack>
);

export default App;
