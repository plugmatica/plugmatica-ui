import {
  Stack,
  Typography,
  Button,
  Checkbox,
  DataTable,
  type TableColumnContribution,
} from "@plugmatica/ui-kit";
import * as React from "react";
import {
  DemoExtensionHost,
  demoContribution,
  type DemoContribution,
  type DemoExtensionRuntime,
} from "../../../../demo-support/DemoExtensionHost";
type Customer = { id: string; name: string; status: string };
const rows: Customer[] = [
  { id: "CUS-001", name: "Northwind", status: "Active" },
  { id: "CUS-002", name: "Contoso", status: "On hold" },
];
const columns = [
  { accessorKey: "name", header: "Customer" },
  { accessorKey: "status", header: "Status" },
];
export default function ContributionDemo() {
  const [cancelSelection, setCancelSelection] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const runtime = React.useMemo<DemoExtensionRuntime>(
    () => ({
      async resolveUi<TContribution>({ point }: { point: string }) {
        const entries: DemoContribution<TableColumnContribution<Customer>>[] =
          point === "columns"
            ? [
                demoContribution<TableColumnContribution<Customer>>("risk", {
                  key: "risk",
                  header: "Risk (extension)",
                  renderCell: (row) =>
                    row.status === "On hold" ? "Review required" : "Low",
                }),
              ]
            : [];
        return entries as unknown as DemoContribution<TContribution>[];
      },
      renderUi: ({ point, payload }) =>
        point === "row.actions" ? (
          <Button
            size="sm"
            onClick={() =>
              setStatus(
                `Audit opened for ${(payload as { row: Customer }).row.name}.`,
              )
            }
          >
            Audit
          </Button>
        ) : null,
      runOperation: async ({ operation, payload, execute }) => {
        if (operation === "row.select" && cancelSelection) {
          setStatus("Selection cancelled by the preview extension.");
          return { status: "cancelled", execution: "none", result: undefined };
        }
        return {
          status: "completed",
          execution: "owner",
          result: await execute(payload),
        };
      },
    }),
    [cancelSelection],
  );
  return (
    <Stack gap="md">
      <Typography.Text as="p">
        A docs-only host contributes a risk column and Audit action. The
        contributed Audit control uses the same public Button contract as owner
        UI, so it remains extension-aware without a separate semantic variant.
        Try Select all with the selection hook blocked; it follows the same
        policy as a single row.
      </Typography.Text>
      <Checkbox
        checked={cancelSelection}
        onCheckedChange={(checked) => setCancelSelection(checked === true)}
        label="Block selection in extension hook"
      />
      <DemoExtensionHost surface="table" runtime={runtime}>
        <DataTable
          extension="customer.list"
          data={rows}
          columns={columns}
          getRowId={(row) => row.id}
          showSelection
          enableColumnReordering
          onRowSelect={(row, selected) =>
            setStatus(`${row.name}: ${selected ? "selected" : "deselected"}.`)
          }
        />
      </DemoExtensionHost>
      <Typography.Text as="p" role="status">
        {status}
      </Typography.Text>
    </Stack>
  );
}
