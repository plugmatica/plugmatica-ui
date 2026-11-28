import * as React from "react";
import { Badge, Button } from "@plugmatica/ui-kit";

/** Interactive local counters; clicks do not alter any backend data. */
export default function BadgeWithButtonDemo() {
  const [unread, setUnread] = React.useState(3);
  const [openIssues, setOpenIssues] = React.useState(12);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          disabled={unread === 0}
          onClick={() => setUnread(0)}
          trailing={
            <Badge size="sm" variant="destructive">
              {unread}
            </Badge>
          }
        >
          Mark notifications read
        </Button>
        <Button
          variant="outlined"
          size="sm"
          disabled={openIssues === 0}
          onClick={() => setOpenIssues((count) => Math.max(0, count - 1))}
          trailing={
            <Badge size="sm" variant="secondary">
              {openIssues}
            </Badge>
          }
        >
          Resolve one issue
        </Button>
        <Button
          variant="text"
          size="sm"
          onClick={() => {
            setUnread(3);
            setOpenIssues(12);
          }}
        >
          Reset counters
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {unread} unread notifications; {openIssues} open issues (local demo only).
      </p>
    </div>
  );
}
