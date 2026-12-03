import {
  Stack,
  Typography,
  DataTable,
  type DataTableDensity,
  Select,
} from "@plugmatica/ui-kit";
import * as React from "react";

const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Name", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];

const data = [
  { id: "1", name: "Apple", status: "Active" },
  { id: "2", name: "Banana", status: "Inactive" },
  { id: "3", name: "Cherry", status: "Active" },
];

const App: React.FC = () => {
  const [density, setDensity] = React.useState<DataTableDensity>("default");

  return (
    <Stack gap="lg" fullWidth>
      <Stack direction="row" align="center" gap="sm">
        <Typography.Text size="sm" weight="medium">
          Density:
        </Typography.Text>
        <Stack width={160} shrink>
          <Select
            aria-label="Density"
            value={density}
            onValueChange={(v) => setDensity(v as DataTableDensity)}
            options={[
              { value: "compact", label: "Compact" },
              { value: "default", label: "Default" },
              { value: "relaxed", label: "Relaxed" },
            ]}
          />
        </Stack>
      </Stack>
      <DataTable
        columns={columns}
        data={data}
        density={density}
        enableColumnResizing
      />
    </Stack>
  );
};

export default App;
