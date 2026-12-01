import * as React from "react";
import { Button, Stack, Typography } from "@plugmatica/ui-kit";

const longIdentifier = "quarterly-business-intelligence-report-for-western-region-2026";

export default function ConstrainedStackDemo() {
  const [expanded, setExpanded] = React.useState(false);
  const detailsId = React.useId();

  return (
    <Stack align="stretch" fullWidth gap="sm" padding="sm" paddingBlock="md" className="max-w-md rounded-md border">
      <Stack direction="row" gap="md" align="center" fullWidth>
        <Stack align="stretch" grow gap="xs">
          <Typography.Text weight="medium" truncate>{longIdentifier}</Typography.Text>
          <Typography.Text color="muted" size="sm">Long text yields to the action, even in a narrow pane.</Typography.Text>
        </Stack>
        <Button
          size="sm"
          variant="outlined"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Hide details" : "Inspect"}
        </Button>
      </Stack>
      <div id={detailsId} hidden={!expanded}>
        <Stack align="stretch" gap="xs" indent="md">
          <Typography.Text weight="medium">Complete identifier</Typography.Text>
          <Typography.Text className="break-all">{longIdentifier}</Typography.Text>
        </Stack>
      </div>
    </Stack>
  );
}
