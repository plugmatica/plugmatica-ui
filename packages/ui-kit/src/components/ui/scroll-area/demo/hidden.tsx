"use client";

import * as React from "react";
import { Button, ScrollArea } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [visibility, setVisibility] = React.useState<"hidden" | "auto">("hidden");
  return (
    <div className="space-y-3">
      <Button
        size="sm"
        variant="outlined"
        aria-pressed={visibility === "hidden"}
        onClick={() => setVisibility((value) => value === "hidden" ? "auto" : "hidden")}
      >
        {visibility === "hidden" ? "Show scrollbars" : "Hide scrollbars"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        Scrollbars are {visibility === "hidden" ? "hidden, but content still scrolls" : "visible when needed"}.
      </p>
      <section role="region" aria-label="Scrollable activity log">
        <ScrollArea
          visibility={visibility}
          showShadow
          className="h-48 w-64 max-w-full rounded-md border border-border bg-muted/30"
        >
          <div className="p-4">
            <h4 className="mb-4 text-sm font-medium leading-none">Activity log</h4>
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="py-2 text-sm">
                Event {i + 1}: Completed
              </div>
            ))}
          </div>
        </ScrollArea>
      </section>
    </div>
  );
};

export default App;
