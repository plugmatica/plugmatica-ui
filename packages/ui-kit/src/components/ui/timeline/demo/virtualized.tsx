import { Timeline, Button, type TimelineEvent, type TimelineStatus } from "@plugmatica/ui-kit";
import * as React from "react";

const statuses: TimelineStatus[] = ["success", "warning", "error", "info"];
const largeEvents: TimelineEvent[] = Array.from({ length: 1000 }, (_, index) => ({
  id: index,
  title: `Audit event ${index + 1}`,
  description: `Event ${index + 1} of 1,000 in this locally generated audit feed.`,
  timestamp: `${Math.floor(index / 60)}h ago`,
  status: statuses[index % statuses.length],
}));

export default function TimelineVirtualizedDemo() {
  const [reverse, setReverse] = React.useState(false);
  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Button size="sm" variant="outlined" onClick={() => setReverse((value) => !value)}>
          {reverse ? "Show original order" : "Reverse 1,000 events"}
        </Button>
        <span role="status" className="text-sm text-muted-foreground">1,000 events · {reverse ? "reversed" : "original"} order</span>
      </div>
      <div className="h-96 border rounded-md overflow-hidden">
        <Timeline events={largeEvents} reverse={reverse} virtualized estimateItemSize={80} />
      </div>
      <p className="text-sm text-muted-foreground mt-2">
        Scroll inside the bordered area. Only visible rows and an overscan buffer are mounted.
      </p>
    </div>
  );
}
