import { Button, Separator } from "@plugmatica/ui-kit";
import * as React from "react";

/** Fixed toolbar separators and stretched dividers between taller content. */
export default function App() {
  const [pane, setPane] = React.useState<"overview" | "activity">("overview");

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          variant={pane === "overview" ? "solid" : "outlined"}
          aria-pressed={pane === "overview"}
          onClick={() => setPane("overview")}
        >
          Overview
        </Button>
        <Separator orientation="vertical" stretch={false} decorative />
        <Button
          size="sm"
          variant={pane === "activity" ? "solid" : "outlined"}
          aria-pressed={pane === "activity"}
          onClick={() => setPane("activity")}
        >
          Activity
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {pane === "overview" ? "Overview: latest account summary." : "Activity: recent account events."}
      </p>

      <div className="flex items-center gap-3">
        <div>
          <strong className="text-sm">Assigned</strong>
          <p className="text-sm text-muted-foreground">Engineering and design</p>
        </div>
        <Separator orientation="vertical" decorative />
        <div>
          <strong className="text-sm">Updated</strong>
          <p className="text-sm text-muted-foreground">A moment ago</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        The first divider uses <code>stretch={"{false}"}</code> to keep its token height;
        the second fills its flex row's cross-axis.
      </p>
    </div>
  );
}
