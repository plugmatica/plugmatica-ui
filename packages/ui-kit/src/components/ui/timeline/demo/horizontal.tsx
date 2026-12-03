import { Stack, Typography, Timeline, Button } from "@plugmatica/ui-kit";
import * as React from "react";

const events = [
  { id: "created", title: "Created", description: "Account created" },
  {
    id: "verified",
    title: "Verified",
    description:
      "Email verified after the customer completed the confirmation step",
    markerSize: "lg" as const,
    isExpandable: true,
    content: "Additional verification details are available here.",
  },
  { id: "active", title: "Active", description: "Profile configured" },
];

export default function TimelineHorizontalDemo() {
  const [alternate, setAlternate] = React.useState(false);
  return (
    <Stack gap="sm" padding="lg" shrink>
      <Stack direction="row" wrap>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setAlternate((value) => !value)}
        >
          {alternate ? "Use standard layout" : "Use alternate layout"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {alternate ? "Alternate" : "Standard"} horizontal layout — events
        alternate above and below a common axis when enabled.
      </Typography.Text>
      <Timeline
        events={events}
        orientation="horizontal"
        layout={alternate ? "alternate" : "left"}
      />
    </Stack>
  );
}
