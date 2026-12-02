import * as React from "react";
import { Button, Pagination, Stack } from "@plugmatica/ui-kit";

/** Thousands of pages remain bounded in DOM size; controls stay 1-based. */
export default function PaginationComplexDemo() {
  const [page, setPage] = React.useState(12);
  const [pageSize, setPageSize] = React.useState(10);
  const total = 240;
  const changePageSize = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1); // Changing the data window resets the controlled page.
  };

  return (
    <Stack align="stretch" gap="md">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Example page size">
        <span className="text-sm text-muted-foreground">Rows per page:</span>
        {[10, 20, 40].map((size) => (
          <Button key={size} size="sm" variant="outlined" aria-pressed={pageSize === size} onClick={() => changePageSize(size)}>
            {size}
          </Button>
        ))}
      </div>
      <Pagination total={total} page={page} pageSize={pageSize} onPageChange={setPage} />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing results {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total} (page {page} of {Math.ceil(total / pageSize)}).
        Ellipses represent omitted page numbers, not clickable jumps.
      </p>
    </Stack>
  );
}
