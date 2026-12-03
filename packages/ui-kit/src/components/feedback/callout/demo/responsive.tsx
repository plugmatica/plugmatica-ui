import { Button, Callout, Stack, Typography, Slider } from "@plugmatica/ui-kit";
import * as React from "react";

/** Change the parent width: Callout responds to its container, not viewport alone. */
export default function CalloutResponsiveDemo() {
  const [width, setWidth] = React.useState(360);
  const [inspected, setInspected] = React.useState(false);
  const widthId = React.useId();
  const detailsId = React.useId();

  return (
    <Stack gap="md">
      <Stack gap="md">
        <Typography.Text id={widthId} weight="medium" size="sm">
          Callout container width
        </Typography.Text>
        <Slider
          aria-labelledby={widthId}
          value={[width]}
          min={240}
          max={720}
          step={20}
          onValueChange={([value]) => setWidth(value)}
        />
        <Typography.Text size="sm" color="muted">
          {width} px
        </Typography.Text>
      </Stack>
      <Stack width={width} shrink>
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
      </Stack>
      <Typography.Text
        as="p"
        id={detailsId}
        role="status"
        hidden={!inspected}
        size="sm"
      >
        Example only: the integration has no credentials configured and no
        request is sent.
      </Typography.Text>
    </Stack>
  );
}
