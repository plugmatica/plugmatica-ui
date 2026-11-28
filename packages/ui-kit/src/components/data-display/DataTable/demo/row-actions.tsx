import { Button, DataTable, Icons } from "@plugmatica/ui-kit";
import * as React from "react";

const columns = [
  { header: "Customer", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];

const data = [
  { id: "customer-1", name: "Northstar Retail", status: "Active" },
  { id: "customer-2", name: "Harbour Foods", status: "Pending" },
];

export default function DataTableRowActionsDemo() {
  const [message, setMessage] = React.useState("");
  return (
    <div className="space-y-2">
      <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-2">
        <div className="text-sm font-medium">Inline</div>
        <DataTable
          columns={columns}
          data={data}
          getRowId={(row) => row.id}
          hideToolbar
          hidePagination
          rowActionsMode="inline"
          renderRowActions={(row) => (
            <>
              <Button
                size="sm"
                variant="text"
                onClick={() => setMessage(`Viewed ${row.name} (local)`)}
                leading={<Icons.Eye aria-hidden="true" />}
              >
                View {row.name}
              </Button>
              <Button
                size="sm"
                variant="text"
                onClick={() => setMessage(`Editing ${row.name} (local)`)}
                leading={<Icons.Pencil aria-hidden="true" />}
              >
                Edit
              </Button>
            </>
          )}
        />
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Menu</div>
        <DataTable
          columns={columns}
          data={data}
          getRowId={(row) => row.id}
          hideToolbar
          hidePagination
          rowActionsMode="menu"
          renderRowActions={(row) => (
            <>
              <Button
                size="sm"
                variant="text"
                onClick={() => setMessage(`Viewed ${row.name} (local)`)}
                leading={<Icons.Eye aria-hidden="true" />}
              >
                View {row.name}
              </Button>
              <Button
                size="sm"
                variant="text"
                onClick={() => setMessage(`Editing ${row.name} (local)`)}
                leading={<Icons.Pencil aria-hidden="true" />}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="text"
                color="destructive"
                onClick={() => setMessage(`Archived ${row.name} in this demo only`)}
                leading={<Icons.Archive aria-hidden="true" />}
              >
                Archive
              </Button>
            </>
          )}
        />
      </div>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {message || "Run a row action from either presentation."}
      </p>
    </div>
  );
}
