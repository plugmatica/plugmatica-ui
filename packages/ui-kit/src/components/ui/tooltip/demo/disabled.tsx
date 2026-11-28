import * as React from "react";
import { Button, Tooltip, TooltipProvider } from "@plugmatica/ui-kit";

export default function TooltipDisabledDemo() {
  const [showHint, setShowHint] = React.useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" size="sm" onClick={() => setShowHint((value) => !value)}>
          {showHint ? "Disable hint" : "Enable hint"}
        </Button>
        <Tooltip content="This tooltip can be enabled or disabled" disabled={!showHint}>
          <Button variant="outlined">Focus or hover for a hint</Button>
        </Tooltip>
        <Tooltip content={0}><Button variant="outlined">Zero warnings</Button></Tooltip>
        <p role="status" className="text-sm text-muted-foreground">
          Hint is {showHint ? "enabled" : "disabled"}; zero is still valid content.
        </p>
      </div>
    </TooltipProvider>
  );
}
