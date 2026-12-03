import {
  Stack,
  Typography,
  Button,
  Checkbox,
  DataTable,
} from "@plugmatica/ui-kit";
import * as React from "react";
import type { SortingState, PaginationState } from "@tanstack/react-table";
type Row = { id: string; name: string; status: string };
const records: Row[] = Array.from({ length: 47 }, (_, index) => ({
  id: String(index + 1),
  name: `Customer ${String(index + 1).padStart(2, "0")}`,
  status: index % 3 === 0 ? "On hold" : "Active",
}));
const columns = [
  { header: "ID", accessorKey: "id" },
  { header: "Customer", accessorKey: "name" },
  { header: "Status", accessorKey: "status" },
];
export default function ServerQueryDemo() {
  const [data, setData] = React.useState<Row[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [query, setQuery] = React.useState("");
  const [total, setTotal] = React.useState(records.length);
  const [fail, setFail] = React.useState(false);
  const [revision, setRevision] = React.useState(0);
  React.useEffect(() => {
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      if (fail) {
        setError(new Error("Simulated query failure. Disable it and retry."));
        setLoading(false);
        return;
      }
      const filtered = records.filter((row) =>
        `${row.name} ${row.status}`.toLowerCase().includes(query.toLowerCase()),
      );
      const sorted = [...filtered].sort((a, b) => {
        for (const rule of sorting) {
          const result = a[rule.id as keyof Row].localeCompare(
            b[rule.id as keyof Row],
            undefined,
            { numeric: true },
          );
          if (result) return rule.desc ? -result : result;
        }
        return 0;
      });
      setTotal(sorted.length);
      setData(
        sorted.slice(
          pagination.pageIndex * pagination.pageSize,
          (pagination.pageIndex + 1) * pagination.pageSize,
        ),
      );
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [sorting, pagination, query, fail, revision]);
  return (
    <Stack gap="md">
      <Typography.Text as="p">
        A deterministic local query simulates a server. Sorting changes record
        order; filtering changes the total; page size changes the returned
        slice. Superseded queries are cancelled.
      </Typography.Text>
      <Checkbox
        checked={fail}
        onCheckedChange={(checked) => setFail(checked === true)}
        label="Simulate query failure"
      />
      <Button
        variant="outlined"
        disabled={loading}
        onClick={() => setRevision((value) => value + 1)}
      >
        Retry / refresh
      </Button>
      <DataTable
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        loading={loading}
        error={error}
        manualSorting
        manualPagination
        manualFiltering
        rowCount={total}
        state={{ sorting, pagination, globalFilter: query }}
        onSortingChange={(update) => {
          setSorting(update);
          setPagination((value) => ({ ...value, pageIndex: 0 }));
        }}
        onGlobalFilterChange={(update) => {
          setQuery(update);
          setPagination((value) => ({ ...value, pageIndex: 0 }));
        }}
        onPaginationChange={setPagination}
        enableColumnReordering
        showSelection
      />
      <Typography.Text as="p" role="status">
        {loading
          ? "Loading query…"
          : `${data.length} rows returned; ${total} matches.`}
      </Typography.Text>
    </Stack>
  );
}
