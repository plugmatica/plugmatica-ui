import {
  Stack,
  Grid,
  Typography,
  DataTable,
  Icon,
  type DataTableRowAction,
} from "@plugmatica/ui-kit";
import * as React from "react";

const columns = [
  { header: "Customer", accessorKey: "name", size: 144 },
  { header: "Status", accessorKey: "status", size: 88 },
];

type Customer = { id: string; name: string; status: string };
const data: Customer[] = [
  { id: "customer-1", name: "Northstar Retail", status: "Active" },
  { id: "customer-2", name: "Harbour Foods", status: "Pending" },
];

export default function DataTableRowActionsDemo() {
  const [message, setMessage] = React.useState("");
  const actions: DataTableRowAction<Customer>[] = [
    {
      key: "view",
      onSelect: (row) => setMessage(`Viewed ${row.name} (local)`),
    },
    {
      key: "edit",
      onSelect: (row) => setMessage(`Editing ${row.name} (local)`),
    },
    {
      key: "duplicate",
      label: "Duplicate",
      icon: <Icon name="Copy" />,
      onSelect: (row) => setMessage(`Duplicated ${row.name} (local)`),
    },
    {
      key: "download",
      label: "Download",
      icon: <Icon name="Download" />,
      onSelect: (row) =>
        setMessage(`Download requested for ${row.name} (local)`),
    },
    {
      key: "history",
      label: "History",
      icon: <Icon name="History" />,
      onSelect: (row) => setMessage(`Viewed history for ${row.name} (local)`),
    },
    {
      key: "disable",
      hidden: (row) => row.status !== "Active",
      onSelect: (row) => setMessage(`Disabled ${row.name} (local)`),
    },
    {
      key: "enable",
      hidden: (row) => row.status === "Active",
      onSelect: (row) => setMessage(`Enabled ${row.name} (local)`),
    },
    {
      key: "archive",
      label: "Archive",
      icon: <Icon name="Archive" />,
      color: "destructive",
      onSelect: (row) => setMessage(`Archived ${row.name} in this demo only`),
    },
    {
      key: "delete",
      disabled: (row) => row.status === "Active",
      onSelect: (row) => setMessage(`Deleted ${row.name} in this demo only`),
    },
  ];
  return (
    <Stack gap="sm">
      <Grid layout="auto-fit" minItemWidth={480} gap="lg">
        <Stack gap="sm">
          <Typography.Text as="p" size="sm" weight="medium">
            Inline with overflow (two priority actions)
          </Typography.Text>
          <DataTable
            columns={columns}
            data={data}
            getRowId={(row) => row.id}
            hideToolbar
            hidePagination
            rowActionsMode="inline"
            maxInlineActions={2}
            rowActions={actions}
          />
        </Stack>

        <Stack gap="sm">
          <Typography.Text as="p" size="sm" weight="medium">
            Menu
          </Typography.Text>
          <DataTable
            columns={columns}
            data={data}
            getRowId={(row) => row.id}
            hideToolbar
            hidePagination
            rowActionsMode="menu"
            rowActions={actions}
          />
        </Stack>
      </Grid>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {message || "Run a row action from either presentation."}
      </Typography.Text>
    </Stack>
  );
}
