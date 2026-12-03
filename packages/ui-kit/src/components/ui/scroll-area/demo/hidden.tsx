"use client";

import * as React from "react";
import {
  Button,
  Card,
  ScrollArea,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function HiddenScrollAreaDemo() {
  const [visibility, setVisibility] = React.useState<"hidden" | "auto">(
    "hidden",
  );
  return (
    <Stack gap="md" align="start">
      <Button
        size="sm"
        variant="outlined"
        aria-pressed={visibility === "hidden"}
        onClick={() =>
          setVisibility((value) => (value === "hidden" ? "auto" : "hidden"))
        }
      >
        {visibility === "hidden" ? "Show scrollbars" : "Hide scrollbars"}
      </Button>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Scrollbars are{" "}
        {visibility === "hidden"
          ? "hidden, but content still scrolls"
          : "visible when needed"}
        .
      </Typography.Text>
      <Card title="Activity log" variant="outline" density="compact">
        <ScrollArea
          visibility={visibility}
          showShadow
          width={256}
          height={192}
          viewportProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Scrollable activity log",
          }}
        >
          <Stack gap="md" paddingBlock="sm">
            {Array.from({ length: 15 }, (_, index) => (
              <Typography.Text key={index} size="sm">
                Event {index + 1}: Completed
              </Typography.Text>
            ))}
          </Stack>
        </ScrollArea>
      </Card>
    </Stack>
  );
}
