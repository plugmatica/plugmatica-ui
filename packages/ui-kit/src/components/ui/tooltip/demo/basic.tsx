import * as React from "react";
import { Tooltip, TooltipProvider, Button } from "@plugmatica/ui-kit";
import { BookmarkPlus, CircleHelp } from "lucide-react";

export default function TooltipBasicDemo() {
  const [saved, setSaved] = React.useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex items-center gap-3 flex-wrap">
        <Tooltip content="Add this report to your library">
          <Button aria-label={saved ? "Remove report from library" : "Add report to library"} variant="outlined"
            leading={<BookmarkPlus aria-hidden="true" />} onClick={() => setSaved((previous) => !previous)} />
        </Tooltip>
        <Tooltip content="Your library is local to this demo">
          <Button aria-label="Explain library" variant="outlined" leading={<CircleHelp aria-hidden="true" />} />
        </Tooltip>
        <span role="status" className="text-sm text-muted-foreground">
          {saved ? "Report saved in this demo" : "Report is not saved"}
        </span>
      </div>
    </TooltipProvider>
  );
}
