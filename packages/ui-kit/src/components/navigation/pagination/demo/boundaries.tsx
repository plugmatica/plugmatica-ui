import * as React from "react";
import { Button, Pagination, Stack } from "@plugmatica/ui-kit";

/** First/last navigation explicitly demonstrates disabled arrow states. */
export default function PaginationBoundariesDemo() {
  const [page, setPage] = React.useState(1);
  const lastPage = 8;

  return (
    <Stack align="stretch" gap="md">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outlined" onClick={() => setPage(1)} disabled={page === 1}>Jump to first</Button>
        <Button size="sm" variant="outlined" onClick={() => setPage(lastPage)} disabled={page === lastPage}>Jump to last</Button>
      </div>
      <Pagination page={page} pageSize={10} total={lastPage * 10} onPageChange={setPage} />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Page {page} of {lastPage}. {page === 1 ? "Previous is disabled." : page === lastPage ? "Next is disabled." : "Both directions are available."}
      </p>
    </Stack>
  );
}
