import {
  DataTable,
  type DataTableDensity,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Density:</span>
        <Select
          value={density}
          onValueChange={(v) => setDensity(v as DataTableDensity)}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compact">Compact</SelectItem>
            <SelectItem value="default">Default</SelectItem>
            <SelectItem value="relaxed">Relaxed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DataTable
        columns={columns}
        data={data}
        density={density}
        enableColumnResizing
      />
    </div>
  );
};

export default App;
