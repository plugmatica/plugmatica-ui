import {
  Button,
  DataTable,
  type DataTableFacetedFilterDefinition,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2 } from "lucide-react";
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
      icon: Building2,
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
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        This example searches an in-memory list as a stand-in for a bounded
        remote search. Type at least two characters inside the Customer facet.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <output aria-live="polite" className="text-sm">
          {normalizedSearch.length < 2
            ? "Enter two or more characters in the facet search"
            : `${options.length} matching customer option${options.length === 1 ? "" : "s"} (local simulation)`}
        </output>
        <Button size="sm" variant="outlined" onClick={() => setSearch("")} disabled={!search}>
          Reset facet search
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={rows}
        facetedFilters={facets}
        searchPlaceholder="Search records..."
      />
    </div>
  );
}
