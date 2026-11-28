import { Timeline, Button } from "@plugmatica/ui-kit";
import * as React from "react";

const events = [
  { id: "created", title: "Created", description: "Account created" },
  { id: "verified", title: "Verified", description: "Email verified" },
  { id: "active", title: "Active", description: "Profile configured" },
];

export default function TimelineHorizontalDemo() {
  const [alternate, setAlternate] = React.useState(false);
  return (
    <div className="p-4 min-w-0">
      <Button size="sm" variant="outlined" onClick={() => setAlternate((value) => !value)}>
        {alternate ? "Use standard layout" : "Use alternate layout"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground my-3">
        {alternate ? "Alternate" : "Standard"} horizontal layout — all three events remain visible.
      </p>
      <Timeline events={events} orientation="horizontal" layout={alternate ? "alternate" : "left"} />
    </div>
  );
}
