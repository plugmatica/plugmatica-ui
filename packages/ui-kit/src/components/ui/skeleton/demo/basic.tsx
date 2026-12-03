"use client";

import * as React from "react";
import {
  Button,
  Container,
  Skeleton,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Shape a text-loading preview by changing the number of placeholder rows. */
const lineWidths = ["100%", "83%", "75%", "67%", "50%"] as const;

export default function App() {
  const [rows, setRows] = React.useState(3);

  return (
    <Container size="sm" padding="none">
      <Stack gap="md">
        <Stack direction="row" align="center" gap="sm" wrap>
          <Button
            size="sm"
            variant="outlined"
            disabled={rows === 1}
            onClick={() => setRows((count) => Math.max(1, count - 1))}
          >
            Remove row
          </Button>
          <Button
            size="sm"
            variant="outlined"
            disabled={rows === lineWidths.length}
            onClick={() =>
              setRows((count) => Math.min(lineWidths.length, count + 1))
            }
          >
            Add row
          </Button>
        </Stack>
        <Stack gap="sm" aria-label="Text placeholder preview">
          {lineWidths.slice(0, rows).map((width, index) => (
            <Skeleton key={index} height={12} width={width} />
          ))}
        </Stack>
        <Typography.Text as="p" role="status" size="sm" color="muted">
          {rows} decorative placeholder {rows === 1 ? "row" : "rows"}. This is a
          shape preview, not a progress indicator.
        </Typography.Text>
      </Stack>
    </Container>
  );
}
