"use client";

import * as React from "react";
import {
  Button,
  Card,
  ScrollArea,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function HorizontalScrollAreaDemo() {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("ltr");
  return (
    <Stack gap="md" align="start">
      <Button
        size="sm"
        variant="outlined"
        aria-pressed={direction === "rtl"}
        onClick={() =>
          setDirection((current) => (current === "ltr" ? "rtl" : "ltr"))
        }
      >
        Toggle RTL
      </Button>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {direction === "rtl" ? "Right-to-left" : "Left-to-right"} scroll
        direction. Scroll to check the edge shadows.
      </Typography.Text>
      <Card variant="outline" density="compact">
        <ScrollArea
          orientation="horizontal"
          dir={direction}
          showShadow
          width={256}
          viewportProps={{
            tabIndex: 0,
            role: "region",
            "aria-label": "Horizontally scrollable cards",
          }}
        >
          <Stack direction="row" gap="md" align="stretch">
            {Array.from({ length: 10 }, (_, index) => (
              <Card key={index} variant="subtle" density="compact">
                <Stack align="center" padding="md">
                  <Typography.Text nowrap>Item {index + 1}</Typography.Text>
                </Stack>
              </Card>
            ))}
          </Stack>
        </ScrollArea>
      </Card>
    </Stack>
  );
}
