import * as React from "react";
import {
  Tooltip,
  TooltipProvider,
  Button,
  Icon,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function TooltipBasicDemo() {
  const [saved, setSaved] = React.useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <Stack direction="row" align="center" gap="md" wrap>
        <Tooltip content="Add this report to your library">
          <Button
            aria-label={
              saved ? "Remove report from library" : "Add report to library"
            }
            variant="outlined"
            leading={<Icon name="BookmarkPlus" />}
            onClick={() => setSaved((previous) => !previous)}
          />
        </Tooltip>
        <Tooltip content="Your library is local to this demo">
          <Button
            aria-label="Explain library"
            variant="outlined"
            leading={<Icon name="CircleHelp" />}
          />
        </Tooltip>
        <Typography.Text role="status" size="sm" color="muted">
          {saved ? "Report saved in this demo" : "Report is not saved"}
        </Typography.Text>
      </Stack>
    </TooltipProvider>
  );
}
