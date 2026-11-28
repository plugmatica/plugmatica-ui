import {
  Card,
  DataTable,
  Grid,
  type DataTableViewMode,
  type DataTableFacetedFilterDefinition,
} from "@plugmatica/ui-kit";
import * as React from "react";

const columns = [
  { header: "Customer", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
  { header: "Region", accessorKey: "region" },
];

const data = [
  { id: "1", name: "Apex Manufacturing", status: "Active", region: "UK" },
  { id: "2", name: "Atlas Components", status: "Active", region: "Ireland" },
  { id: "3", name: "Bluewave Electronics", status: "Inactive", region: "UK" },
];

const facetedFilters: DataTableFacetedFilterDefinition[] = [
  {
    columnId: "status",
    title: "Status",
    quick: true,
    selectionMode: "single",
    options: [
      { label: "Active", value: "Active" },
      { label: "Inactive", value: "Inactive" },
    ],
  },
  {
    columnId: "region",
    title: "Region",
    quick: true,
    selectionMode: "single",
    options: [
      { label: "UK", value: "UK" },
      { label: "Ireland", value: "Ireland" },
    ],
  },
];

export default function GridViewDataTableDemo() {
  const [mode, setMode] = React.useState<DataTableViewMode>("table");
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Switch between table and cards with the view controls. Search and facets use the same collection state in both views.</p>
      <DataTable
      columns={columns}
      data={data}
      viewMode={mode}
      onViewModeChange={setMode}
      getRowId={(row) => row.id}
      searchPlaceholder="Search customers..."
      facetedFilters={facetedFilters}
      renderGridView={({ rows }) => (
        <Grid layout="auto-fit" minItemWidth={220} gap="md">
          {rows.map((row) => (
            <Card key={row.id}>
              <strong>{row.name}</strong>
              <div>{row.status}</div>
              <div>{row.region}</div>
            </Card>
          ))}
        </Grid>
      )}
      />
      <p role="status" className="text-sm text-muted-foreground">Current presentation: {mode === "grid" ? "Cards" : "Table"}.</p>
    </div>
  );
}
