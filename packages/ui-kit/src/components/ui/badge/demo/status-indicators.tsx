import * as React from "react";
import { Badge, Button, Icons, Stack, Typography } from "@plugmatica/ui-kit";

/** The stream is simulated locally; no server connection is made. */
export default function BadgeStatusIndicatorsDemo() {
  const [streaming, setStreaming] = React.useState(false);

  return (
    <Stack align="start" gap="md">
      <Stack direction="row" wrap align="center" gap="md">
        <Badge variant="success" indicator="dot">
          Active
        </Badge>
        <Badge variant="warning" indicator="dot">
          Pending
        </Badge>
        <Badge variant="destructive" indicator="dot">
          Blocked
        </Badge>
        <Badge
          variant={streaming ? "success" : "secondary"}
          indicator={streaming ? "pulse" : "dot"}
        >
          {streaming ? "Simulated stream active" : "Stream idle"}
        </Badge>
        <Badge
          variant="info"
          indicator={<Icons.CircleCheck aria-hidden="true" />}
        >
          Verified
        </Badge>
      </Stack>
      <Button
        size="sm"
        variant="outlined"
        onClick={() => setStreaming((value) => !value)}
      >
        {streaming ? "Stop simulated stream" : "Start simulated stream"}
      </Button>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {streaming
          ? "Local stream simulation is running. No network connection is made."
          : "Local stream simulation is stopped. No network connection is made."}
      </Typography.Text>
    </Stack>
  );
}
