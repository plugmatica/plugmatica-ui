import { Stack, DataTable } from "@plugmatica/ui-kit";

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
    <Stack gap="sm" padding="sm" width={384}>
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        hidePagination
      />
    </Stack>
  );
}
