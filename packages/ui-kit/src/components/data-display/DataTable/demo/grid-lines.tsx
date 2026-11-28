import {
  DataTable,
  type DataTableGridLines,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@plugmatica/ui-kit";
import type { ColumnDef } from "@tanstack/react-table";
import * as React from "react";

type ExampleRow = {
  id: string;
  customer: string;
  status: string;
  region: string;
};

const columns: ColumnDef<ExampleRow>[] = [
  { header: "ID", accessorKey: "id", size: 72, minSize: 72 },
  { header: "Customer", accessorKey: "customer", minSize: 160 },
  { header: "Status", accessorKey: "status", minSize: 120 },
  { header: "Region", accessorKey: "region", minSize: 120 },
];

const data: ExampleRow[] = [
  { id: "1", customer: "Acme Corporation", status: "Active", region: "North" },
  { id: "2", customer: "Tech Solutions", status: "Inactive", region: "South" },
  { id: "3", customer: "Global Industries", status: "Active", region: "West" },
];

const options: Array<{ label: string; value: DataTableGridLines }> = [
  { label: "Horizontal", value: "horizontal" },
  { label: "Vertical", value: "vertical" },
  { label: "Both (default)", value: "both" },
  { label: "None", value: "none" },
];

const App: React.FC = () => {
  const [gridLines, setGridLines] = React.useState<DataTableGridLines>("both");

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Grid lines:</span>
        <Select
          value={gridLines}
          onValueChange={(value) => setGridLines(value as DataTableGridLines)}
        >
          <SelectTrigger className="w-[190px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data}
        gridLines={gridLines}
        hidePagination
      />
    </div>
  );
};

export default App;
