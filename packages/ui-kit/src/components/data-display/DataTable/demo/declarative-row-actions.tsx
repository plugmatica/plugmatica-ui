import {
  Stack,
  Typography,
  DataTable,
  type DataTableRowAction,
} from "@plugmatica/ui-kit";
import * as React from "react";

type Customer = { id: string; name: string; locked: boolean };
const customers: Customer[] = [
  { id: "CUS-101", name: "Northwind", locked: false },
  { id: "CUS-102", name: "Contoso (locked)", locked: true },
];
const columns = [
  { accessorKey: "name", header: "Customer" },
  { accessorKey: "locked", header: "Locked" },
];

export default function DeclarativeRowActionsDemo() {
  const [message, setMessage] = React.useState(
    "Choose an action to preview its local result.",
  );
  const [busy, setBusy] = React.useState(false);
  const actions: DataTableRowAction<Customer>[] = [
    {
      key: "view",
      onSelect: (row) => setMessage(`Opened local preview for ${row.name}.`),
    },
    {
      key: "edit",
      disabled: (row) => row.locked,
      loading: busy,
      onSelect: async (row) => {
        setBusy(true);
        try {
          // Demo-only delay to show pending state; no backend request is made.
          await new Promise<void>((resolve) => setTimeout(resolve, 350));
          setMessage(`Saved simulated local edit for ${row.name}.`);
        } finally {
          setBusy(false);
        }
      },
    },
  ];
  return (
    <Stack gap="sm">
      <Typography.Text as="p" size="sm" color="muted">
        Declarative presets provide translated labels and icons. Edit is
        disabled for a locked customer; async actions prevent duplicate
        submissions.
      </Typography.Text>
      <DataTable
        columns={columns}
        data={customers}
        getRowId={(row) => row.id}
        rowActions={actions}
        rowActionsMode="menu"
        hidePagination
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {message}
      </Typography.Text>
    </Stack>
  );
}
