import * as React from "react";
import { Badge, Button, Icons } from "@plugmatica/ui-kit";

/** The stream is simulated locally; no server connection is made. */
export default function BadgeStatusIndicatorsDemo() {
  const [streaming, setStreaming] = React.useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="success" indicator="dot">
          Active
        </Badge>
        <Badge variant="warning" indicator="dot">
          Pending
        </Badge>
        <Badge variant="destructive" indicator="dot">
          Blocked
        </Badge>
        <Badge variant={streaming ? "success" : "secondary"} indicator={streaming ? "pulse" : "dot"}>
          {streaming ? "Simulated stream active" : "Stream idle"}
        </Badge>
        <Badge variant="info" indicator={<Icons.CircleCheck aria-hidden="true" />}>
          Verified
        </Badge>
      </div>
      <Button size="sm" variant="outlined" onClick={() => setStreaming((value) => !value)}>
        {streaming ? "Stop simulated stream" : "Start simulated stream"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {streaming
          ? "Local stream simulation is running. No network connection is made."
          : "Local stream simulation is stopped. No network connection is made."}
      </p>
    </div>
  );
}
