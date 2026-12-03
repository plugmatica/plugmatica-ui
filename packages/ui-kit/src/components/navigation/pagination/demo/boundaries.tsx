import * as React from "react";
import { Typography, Pagination, Stack } from "@plugmatica/ui-kit";

/** First/last navigation explicitly demonstrates disabled arrow states. */
export default function PaginationBoundariesDemo() {
  const [page, setPage] = React.useState(1);
  const lastPage = 8;

  return (
    <Stack align="stretch" gap="md">
      <Pagination
        page={page}
        pageSize={10}
        total={lastPage * 10}
        onPageChange={setPage}
        showFirstLast
        showPageStatus
      />
      <Pagination
        page={page}
        pageSize={10}
        total={lastPage * 10}
        onPageChange={setPage}
        showFirstLast
        variant="compact"
        aria-label="Compact pagination"
      />
      <Typography.Text as="p" size="sm" color="muted" aria-live="polite">
        Page {page} of {lastPage}.{" "}
        {page === 1
          ? "Previous is disabled."
          : page === lastPage
            ? "Next is disabled."
            : "Both directions are available."}
      </Typography.Text>
    </Stack>
  );
}
