import { Button, Callout } from "@plugmatica/ui-kit";
import * as React from "react";

/** Change the parent width: Callout responds to its container, not viewport alone. */
export default function CalloutResponsiveDemo() {
  const [width, setWidth] = React.useState(360);
  const [inspected, setInspected] = React.useState(false);
  const widthId = React.useId();
  const detailsId = React.useId();

  return (
    <div style={{ display: "grid", gap: "var(--pm-space-3)" }}>
      <div>
        <label htmlFor={widthId}>Callout container width</label>{" "}
        <input
          id={widthId}
          type="range"
          min={240}
          max={720}
          step={20}
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
        />{" "}
        <output htmlFor={widthId}>{width} px</output>
      </div>
      <div style={{ width, maxWidth: "100%" }}>
        <Callout
          variant="warning"
          title="Review sample integration credentials"
          description="Resize the container to see the action wrap without squeezing this longer description."
          actions={
            <Button
              size="sm"
              variant="outlined"
              aria-controls={detailsId}
              aria-expanded={inspected}
              onClick={() => setInspected((value) => !value)}
            >
              {inspected ? "Hide sample details" : "Inspect sample credentials"}
            </Button>
          }
        />
      </div>
      <p id={detailsId} role="status" hidden={!inspected}>
        Example only: the integration has no credentials configured and no request is sent.
      </p>
    </div>
  );
}
