import { DataTable, cn } from "@plugmatica/ui-kit";
import type * as React from "react";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  {
    header: "Progress",
    accessorKey: "progress",
    cell: ({ getValue }: any) => {
      const value = getValue();
      return (
        <div className="w-full flex items-center gap-2">
          <div className="flex-1 bg-muted rounded-[9999px] h-2 relative overflow-hidden">
            <div
              className={cn(
                "h-full rounded-[9999px] transition-all",
                value > 80
                  ? "bg-success"
                  : value > 40
                    ? "bg-primary"
                    : "bg-destructive",
              )}
              style={{ width: `${value}%` }}
            />
          </div>
          <span className="text-xs font-mono">{value}%</span>
        </div>
      );
    },
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: ({ getValue }: any) => {
      const status = getValue();
      return (
        <span
          className={cn(
            "px-2 py-0.5 rounded-[9999px] text-[10px] font-bold uppercase",
            status === "Active"
              ? "bg-success/20 text-success"
              : "bg-muted text-muted-foreground",
          )}
        >
          {status}
        </span>
      );
    },
  },
];

const data = [
  { id: "1", name: "Project A", progress: 85, status: "Active" },
  { id: "2", name: "Project B", progress: 45, status: "Active" },
  { id: "3", name: "Project C", progress: 20, status: "Inactive" },
  { id: "4", name: "Project D", progress: 100, status: "Active" },
];

const App: React.FC = () => (
  <div className="w-full">
    <p className="mb-2 text-sm text-muted-foreground">
      DataTable with custom cell renderers for data visualization, plus
      reordering and resizing.
    </p>
    <DataTable
      columns={columns}
      data={data}
      enableColumnReordering
      enableColumnResizing
    />
  </div>
);

export default App;
