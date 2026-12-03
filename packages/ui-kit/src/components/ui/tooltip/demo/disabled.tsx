import * as React from "react";
import {
  Button,
  Tooltip,
  TooltipProvider,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function TooltipDisabledDemo() {
  const [showHint, setShowHint] = React.useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <Stack direction="row" wrap align="center" gap="md">
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setShowHint((value) => !value)}
        >
          {showHint ? "Disable hint" : "Enable hint"}
        </Button>
        <Tooltip
          content="This tooltip can be enabled or disabled"
          disabled={!showHint}
        >
          <Button variant="outlined">Focus or hover for a hint</Button>
        </Tooltip>
        <Tooltip content={0}>
          <Button variant="outlined">Zero warnings</Button>
        </Tooltip>
        <Typography.Text as="p" role="status" size="sm" color="muted">
          Hint is {showHint ? "enabled" : "disabled"}; zero is still valid
          content.
        </Typography.Text>
      </Stack>
    </TooltipProvider>
  );
}
