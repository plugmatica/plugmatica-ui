import * as React from "react";
import { Typography, Pagination, Stack } from "@plugmatica/ui-kit";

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
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={changePageSize}
        pageSizeOptions={[10, 20, 40]}
        showFirstLast
        showPageStatus
      />
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        Showing results {(page - 1) * pageSize + 1}–
        {Math.min(page * pageSize, total)} of {total} (page {page} of{" "}
        {Math.ceil(total / pageSize)}). Ellipses represent omitted page numbers,
        not clickable jumps.
      </Typography.Text>
    </Stack>
  );
}
