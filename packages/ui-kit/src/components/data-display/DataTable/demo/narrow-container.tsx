import { DataTable } from "@plugmatica/ui-kit";

const rows = [
  {
    id: "CUS-001",
    customer: "Northstar Distribution",
    site: "North Regional Distribution Centre",
    status: "Active",
  },
];
const columns = [
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "site", header: "Site" },
  { accessorKey: "status", header: "Status" },
];

export default function DataTableNarrowContainerDemo() {
  return (
    <div className="max-w-sm rounded-md border p-2">
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        hidePagination
      />
    </div>
  );
}
