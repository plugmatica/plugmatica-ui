import * as React from "react";
import {
  Stack,
  Typography,
  Button,
  Checkbox,
  Collapsible,
} from "@plugmatica/ui-kit";

export default function CollapsibleDisabledDemo() {
  const [enabled, setEnabled] = React.useState(false);
  return (
    <Stack width={384} gap="md">
      <Checkbox
        label="Allow advanced details"
        checked={enabled}
        onCheckedChange={(next) => setEnabled(next === true)}
      />
      <Collapsible
        disabled={!enabled}
        trigger={
          <Button variant="outlined" disabled={!enabled}>
            Advanced details
          </Button>
        }
      >
        <Stack paddingBlock="sm">
          <Typography.Text as="p" size="sm">
            Details become available when the option above is enabled.
          </Typography.Text>
        </Stack>
      </Collapsible>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {enabled
          ? "Disclosure enabled."
          : "Disclosure unavailable until enabled."}
      </Typography.Text>
    </Stack>
  );
}
