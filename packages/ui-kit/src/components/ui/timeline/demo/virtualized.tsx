import {
  Stack,
  Typography,
  Timeline,
  Button,
  type TimelineEvent,
  type TimelineStatus,
} from "@plugmatica/ui-kit";
import * as React from "react";

const statuses: TimelineStatus[] = ["success", "warning", "error", "info"];
const largeEvents: TimelineEvent[] = Array.from(
  { length: 1000 },
  (_, index) => ({
    id: index,
    title: `Audit event ${index + 1}`,
    description: `Event ${index + 1} of 1,000 in this locally generated audit feed.`,
    timestamp: `${Math.floor(index / 60)}h ago`,
    status: statuses[index % statuses.length],
  }),
);

export default function TimelineVirtualizedDemo() {
  const [reverse, setReverse] = React.useState(false);
  return (
    <Stack gap="sm" padding="lg">
      <Stack direction="row" wrap align="center" gap="md">
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setReverse((value) => !value)}
        >
          {reverse ? "Show original order" : "Reverse 1,000 events"}
        </Button>
        <Typography.Text size="sm" color="muted" role="status">
          1,000 events · {reverse ? "reversed" : "original"} order
        </Typography.Text>
      </Stack>
      <Stack gap="sm" height={384} shrink>
        <Timeline
          events={largeEvents}
          reverse={reverse}
          virtualized
          estimateItemSize={80}
        />
      </Stack>
      <Typography.Text as="p" size="sm" color="muted">
        Scroll inside the bounded timeline. Only visible rows and an overscan
        buffer are mounted.
      </Typography.Text>
    </Stack>
  );
}
