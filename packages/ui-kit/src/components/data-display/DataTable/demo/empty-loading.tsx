import { Typography, DataTable, ErrorState, Stack } from "@plugmatica/ui-kit";
const columns = [{ accessorKey: "name", header: "Customer" }];
type CustomerRow = { name: string };
export default function DataTableEmptyLoadingDemo() {
  const rows: CustomerRow[] = [];
  return (
    <Stack align="stretch" gap="lg">
      <DataTable data={rows} columns={columns} />
      <DataTable
        data={rows}
        columns={columns}
        loading
        loadingState={<Typography.Text>Loading customers…</Typography.Text>}
      />
      <DataTable
        data={rows}
        columns={columns}
        error={new Error("Customer service is unavailable")}
        errorState={(error) => <ErrorState description={error.message} />}
      />
    </Stack>
  );
}
