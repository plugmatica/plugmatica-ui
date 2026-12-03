import * as React from "react";
import { Badge, Button, Stack, Typography } from "@plugmatica/ui-kit";

/** Interactive local counters; clicks do not alter any backend data. */
export default function BadgeWithButtonDemo() {
  const [unread, setUnread] = React.useState(3);
  const [openIssues, setOpenIssues] = React.useState(12);

  return (
    <Stack align="start" gap="md">
      <Stack direction="row" wrap align="center" gap="md">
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
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {unread} unread notifications; {openIssues} open issues (local demo
        only).
      </Typography.Text>
    </Stack>
  );
}
