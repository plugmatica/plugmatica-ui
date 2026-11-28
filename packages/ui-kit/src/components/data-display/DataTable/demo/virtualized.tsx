import { DataTable } from "@plugmatica/ui-kit";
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
  <div className="w-full">
    <p className="mb-2 text-sm text-muted-foreground">
      DataTable with 1,000 rows, virtualization, reordering, and resizing.
    </p>
    <DataTable
      columns={columns}
      data={data}
      virtualized
      enableColumnReordering
      enableColumnResizing
    />
  </div>
);

export default App;
