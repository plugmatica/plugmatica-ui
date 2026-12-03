import {
  Badge,
  DataTable,
  Progress,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";

type Project = { id: string; name: string; progress: number; status: string };
const columns: ColumnDef<Project>[] = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  {
    header: "Progress",
    accessorKey: "progress",
    cell: ({ row }) => {
      const value = row.original.progress;
      return (
        <Progress
          value={value}
          showValue
          valuePosition="end"
          thickness={8}
          color={
            value > 80 ? "success" : value > 40 ? "primary" : "destructive"
          }
          aria-label={`${row.original.name} progress`}
        />
      );
    },
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: ({ row }) => (
      <Badge
        variant={row.original.status === "Active" ? "success" : "secondary"}
      >
        {row.original.status}
      </Badge>
    ),
  },
];

const data = [
  { id: "1", name: "Project A", progress: 85, status: "Active" },
  { id: "2", name: "Project B", progress: 45, status: "Active" },
  { id: "3", name: "Project C", progress: 20, status: "Inactive" },
  { id: "4", name: "Project D", progress: 100, status: "Active" },
];

const App = () => (
  <Stack gap="sm" fullWidth>
    <Typography.Text as="p" size="sm" color="muted">
      DataTable with custom cell renderers for data visualization, plus
      reordering and resizing.
    </Typography.Text>
    <DataTable
      columns={columns}
      data={data}
      enableColumnReordering
      enableColumnResizing
    />
  </Stack>
);

export default App;
