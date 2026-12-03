import {
  Stack,
  Typography,
  DataTable,
  Icons,
  type DataTableFacetedFilterDefinition,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";
import * as React from "react";

type ExampleRow = {
  id: string;
  name: string;
  status: string;
  type: string;
  region: string;
  owner: string;
  email: string;
};

const columns: ColumnDef<ExampleRow>[] = [
  {
    header: "ID",
    accessorKey: "id",
    size: 72,
    minSize: 72,
    maxSize: 72,
  },
  {
    header: "Name",
    accessorKey: "name",
    meta: { advancedFilterPlacement: "panel" },
    size: 180,
    minSize: 140,
  },
  {
    header: "Status",
    accessorKey: "status",
    size: 130,
    minSize: 110,
  },
  {
    header: "Type",
    accessorKey: "type",
    size: 170,
    minSize: 140,
  },
  {
    header: "Region",
    accessorKey: "region",
    size: 140,
    minSize: 120,
  },
  {
    header: "Owner",
    accessorKey: "owner",
    size: 140,
    minSize: 120,
  },
  {
    header: "Email",
    accessorKey: "email",
    size: 240,
    minSize: 200,
  },
];

const data: ExampleRow[] = [
  {
    id: "1",
    name: "Apple",
    status: "Active",
    type: "Corporate",
    region: "North",
    owner: "Alex",
    email: "apple@example.com",
  },
  {
    id: "2",
    name: "Banana",
    status: "Inactive",
    type: "Mid-market",
    region: "South",
    owner: "Sam",
    email: "banana@example.com",
  },
  {
    id: "3",
    name: "Cherry",
    status: "Active",
    type: "Corporate",
    region: "West",
    owner: "Alex",
    email: "cherry@example.com",
  },
  {
    id: "4",
    name: "Date",
    status: "Inactive",
    type: "Small business",
    region: "North",
    owner: "Jordan",
    email: "date@example.com",
  },
  {
    id: "5",
    name: "Elderberry",
    status: "Active",
    type: "Mid-market",
    region: "East",
    owner: "Sam",
    email: "elderberry@example.com",
  },
];

const facetedFilters: DataTableFacetedFilterDefinition[] = [
  {
    columnId: "status",
    title: "Status",
    icon: Icons.CircleCheck,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "Active", value: "Active", icon: Icons.CircleCheck },
      { label: "Inactive", value: "Inactive", icon: Icons.CircleX },
    ],
  },
  {
    columnId: "type",
    title: "Customer type",
    icon: Icons.UsersRound,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "Corporate", value: "Corporate", icon: Icons.Building2 },
      { label: "Mid-market", value: "Mid-market", icon: Icons.Factory },
      { label: "Small business", value: "Small business", icon: Icons.Store },
    ],
  },
  {
    columnId: "region",
    title: "Region",
    icon: Icons.MapPin,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "North", value: "North", icon: Icons.MapPin },
      { label: "South", value: "South", icon: Icons.MapPin },
      { label: "East", value: "East", icon: Icons.MapPin },
      { label: "West", value: "West", icon: Icons.MapPin },
    ],
  },
  {
    columnId: "owner",
    title: "Owner",
    icon: Icons.UserRound,
    options: [
      { label: "Alex", value: "Alex", icon: Icons.UserRound },
      { label: "Sam", value: "Sam", icon: Icons.UserRound },
      { label: "Jordan", value: "Jordan", icon: Icons.UserRound },
    ],
  },
  {
    columnId: "name",
    title: "Name",
    options: data.map((row) => ({ label: row.name, value: row.name })),
  },
];

const App: React.FC = () => {
  const [lastAction, setLastAction] = React.useState("");
  return (
    <Stack gap="xl" fullWidth>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="semibold">
          1. Persistent Filter Row
        </Typography.Text>
        <Typography.Text as="p" size="xs" color="muted" italic>
          Use this only when spreadsheet-style always-visible inputs are the
          main interaction.
        </Typography.Text>
        <DataTable
          columns={columns}
          data={data}
          enableFilterRow
          enableColumnReordering
          enableColumnResizing
        />
      </Stack>

      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="semibold">
          2. Advanced Column Filtering
        </Typography.Text>
        <Typography.Text as="p" size="xs" color="muted" italic>
          A filtered column is marked in its header and summarized in the
          Filters sheet; the table never gains an extra active-filter row.
        </Typography.Text>
        <DataTable
          columns={columns}
          data={data}
          enableAdvancedFiltering
          enableColumnResizing
        />
      </Stack>

      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="semibold">
          3. Scalable Faceted Filtering
        </Typography.Text>
        <Typography.Text as="p" size="xs" color="muted" italic>
          Only frequent filters are promoted into the control row. All five stay
          available in the Filters sheet, so adding facets never creates a
          toolbar scrollbar or pushes the table down. Wide columns scroll inside
          the table viewport instead of being crushed into unreadable headers.
        </Typography.Text>
        <DataTable
          columns={columns}
          data={data}
          facetedFilters={facetedFilters}
          enableColumnResizing
          rowActionsMode="menu"
          rowActions={[
            {
              key: "view",
              label: (row) => `View ${row.name}`,
              onSelect: (row) =>
                setLastAction(`Viewed ${row.name} (local preview)`),
            },
            {
              key: "edit",
              label: (row) => `Edit ${row.name}`,
              onSelect: (row) =>
                setLastAction(`Opened ${row.name} for local editing`),
            },
          ]}
        />
      </Stack>
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        {lastAction || "Try a row action to see the local result."}
      </Typography.Text>
    </Stack>
  );
};

export default App;
