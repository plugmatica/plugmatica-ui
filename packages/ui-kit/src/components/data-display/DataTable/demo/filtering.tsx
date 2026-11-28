import {
  Button,
  DataTable,
  type DataTableFacetedFilterDefinition,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Building2,
  CircleCheck,
  CircleX,
  Factory,
  MapPin,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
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
    icon: CircleCheck,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "Active", value: "Active", icon: CircleCheck },
      { label: "Inactive", value: "Inactive", icon: CircleX },
    ],
  },
  {
    columnId: "type",
    title: "Customer type",
    icon: UsersRound,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "Corporate", value: "Corporate", icon: Building2 },
      { label: "Mid-market", value: "Mid-market", icon: Factory },
      { label: "Small business", value: "Small business", icon: Store },
    ],
  },
  {
    columnId: "region",
    title: "Region",
    icon: MapPin,
    quick: true,
    selectionMode: "single",
    options: [
      { label: "North", value: "North", icon: MapPin },
      { label: "South", value: "South", icon: MapPin },
      { label: "East", value: "East", icon: MapPin },
      { label: "West", value: "West", icon: MapPin },
    ],
  },
  {
    columnId: "owner",
    title: "Owner",
    icon: UserRound,
    options: [
      { label: "Alex", value: "Alex", icon: UserRound },
      { label: "Sam", value: "Sam", icon: UserRound },
      { label: "Jordan", value: "Jordan", icon: UserRound },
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
  <div className="w-full space-y-8">
    <div>
      <p className="mb-4 text-sm font-semibold">1. Persistent Filter Row</p>
      <p className="mb-2 text-xs text-muted-foreground italic">
        Use this only when spreadsheet-style always-visible inputs are the main
        interaction.
      </p>
      <DataTable
        columns={columns}
        data={data}
        enableFilterRow
        enableColumnReordering
        enableColumnResizing
      />
    </div>

    <div>
      <p className="mb-4 text-sm font-semibold">2. Advanced Column Filtering</p>
      <p className="mb-2 text-xs text-muted-foreground italic">
        A filtered column is marked in its header and summarized in the Filters
        sheet; the table never gains an extra active-filter row.
      </p>
      <DataTable
        columns={columns}
        data={data}
        enableAdvancedFiltering
        enableColumnResizing
      />
    </div>

    <div>
      <p className="mb-4 text-sm font-semibold">
        3. Scalable Faceted Filtering
      </p>
      <p className="mb-2 text-xs text-muted-foreground italic">
        Only frequent filters are promoted into the control row. All five stay
        available in the Filters sheet, so adding facets never creates a toolbar
        scrollbar or pushes the table down. Wide columns scroll inside the table
        viewport instead of being crushed into unreadable headers.
      </p>
      <DataTable
        columns={columns}
        data={data}
        facetedFilters={facetedFilters}
        enableColumnResizing
        rowActionsMode="menu"
        renderRowActions={(row) => (
          <>
            <Button variant="text" size="sm" onClick={() => setLastAction(`Viewed ${row.name} (local preview)`)}>
              View {row.name}
            </Button>
            <Button variant="text" size="sm" onClick={() => setLastAction(`Opened ${row.name} for local editing`)}>
              Edit {row.name}
            </Button>
          </>
        )}
      />
    </div>
    <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
      {lastAction || "Try a row action to see the local result."}
    </p>
  </div>
  );
};

export default App;
