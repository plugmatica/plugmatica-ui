import * as React from "react";
import { Pagination, Stack } from "@plugmatica/ui-kit";

const records = [
  "Design tokens", "Project permissions", "Workspace roles", "Billing history",
  "Activity feed", "Connected apps", "Security settings", "Team members",
  "Audit log", "API keys", "Integrations", "Environment variables",
  "Notifications",
];

/** A controlled page changes the actual list of visible records. */
export default function PaginationBasicDemo() {
  const [page, setPage] = React.useState(1);
  const pageSize = 4;
  const visible = records.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Stack align="stretch" gap="md">
      <ul aria-label="Workspace settings on the selected page" className="list-disc space-y-1 pl-5 text-sm">
        {visible.map((record) => <li key={record}>{record}</li>)}
      </ul>
      <Pagination total={records.length} page={page} pageSize={pageSize} onPageChange={setPage} />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, records.length)} of {records.length} example records (page {page} of {Math.ceil(records.length / pageSize)}).
      </p>
    </Stack>
  );
}
