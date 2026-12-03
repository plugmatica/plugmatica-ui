import {
  Stack,
  Typography,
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
    <Stack gap="sm">
      <Typography.Text as="p" size="sm" color="muted">
        Switch between table and cards with the view controls. Search and facets
        use the same collection state in both views.
      </Typography.Text>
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
              <Card key={row.id} title={row.name}>
                <Stack gap="xs">
                  <Typography.Text>{row.status}</Typography.Text>
                  <Typography.Text color="muted" size="sm">
                    {row.region}
                  </Typography.Text>
                </Stack>
              </Card>
            ))}
          </Grid>
        )}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Current presentation: {mode === "grid" ? "Cards" : "Table"}.
      </Typography.Text>
    </Stack>
  );
}
