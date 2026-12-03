import {
  Stack,
  Typography,
  Button,
  DataTable,
  Icons,
  type DataTableFacetedFilterDefinition,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";
import * as React from "react";

type Row = { id: string; customerId: string; customer: string; status: string };

const rows: Row[] = [
  {
    id: "1",
    customerId: "cus-001",
    customer: "Apex Manufacturing",
    status: "Active",
  },
  {
    id: "2",
    customerId: "cus-002",
    customer: "Atlas Components",
    status: "Active",
  },
  {
    id: "3",
    customerId: "cus-003",
    customer: "Bluewave Electronics",
    status: "Inactive",
  },
  {
    id: "4",
    customerId: "cus-004",
    customer: "Northstar Retail",
    status: "Active",
  },
];

const columns: ColumnDef<Row>[] = [
  {
    accessorKey: "customerId",
    header: "Customer",
    cell: ({ row }) => row.original.customer,
  },
  { accessorKey: "status", header: "Status" },
];

export default function SearchableFacetDemo() {
  const [search, setSearch] = React.useState("");
  const normalizedSearch = search.trim();
  const options =
    normalizedSearch.length >= 2
      ? rows
          .filter((row) =>
            row.customer.toLowerCase().includes(normalizedSearch.toLowerCase()),
          )
          .map((row) => ({ value: row.customerId, label: row.customer }))
      : [];

  const facets: DataTableFacetedFilterDefinition[] = [
    {
      columnId: "customerId",
      title: "Customer",
      icon: Icons.Building2,
      quick: true,
      options,
      search: {
        value: search,
        onValueChange: setSearch,
        placeholder: "Search customers...",
        minSearchLength: 2,
      },
    },
  ];

  return (
    <Stack gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        This example searches an in-memory list as a stand-in for a bounded
        remote search. Type at least two characters inside the Customer facet.
      </Typography.Text>
      <Stack direction="row" wrap align="center" justify="between" gap="sm">
        <Typography.Text role="status" size="sm" aria-live="polite">
          {normalizedSearch.length < 2
            ? "Enter two or more characters in the facet search"
            : `${options.length} matching customer option${options.length === 1 ? "" : "s"} (local simulation)`}
        </Typography.Text>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setSearch("")}
          disabled={!search}
        >
          Reset facet search
        </Button>
      </Stack>
      <DataTable
        columns={columns}
        data={rows}
        facetedFilters={facets}
        searchPlaceholder="Search records..."
      />
    </Stack>
  );
}
