import { Separator } from "@plugmatica/ui-kit";
import * as React from "react";

/**
 * Basic horizontal separator between sections.
 */
const App = () => (
  <div className="space-y-4">
    <div className="text-sm font-medium">Section one</div>
    <p className="text-sm text-muted-foreground">
      This section is separated from the next using <code>Separator</code>.
    </p>

    <Separator />

    <div className="text-sm font-medium">Section two</div>
    <p className="text-sm text-muted-foreground">
      Use separators to visually group related content without adding extra
      chrome.
    </p>
  </div>
);

export default App;
