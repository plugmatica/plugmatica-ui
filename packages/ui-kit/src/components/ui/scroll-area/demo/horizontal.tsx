"use client";

import * as React from "react";
import { Button, ScrollArea } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("ltr");

  return (
    <div className="space-y-3">
      <Button
        size="sm"
        variant="outlined"
        aria-pressed={direction === "rtl"}
        onClick={() => setDirection((current) => current === "ltr" ? "rtl" : "ltr")}
      >
        Toggle RTL
      </Button>
      <p className="text-sm text-muted-foreground" role="status">
        {direction === "rtl" ? "Right-to-left" : "Left-to-right"} scroll direction. Scroll to check the edge shadows.
      </p>
      <section role="region" aria-label="Horizontally scrollable cards" dir={direction}>
        <ScrollArea
          orientation="horizontal"
          dir={direction}
          showShadow
          className="w-64 max-w-full whitespace-nowrap rounded-md border border-border"
        >
          <div className="flex w-max gap-4 p-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="flex h-16 w-32 shrink-0 items-center justify-center rounded bg-muted"
              >
                Item {i + 1}
              </div>
            ))}
          </div>
        </ScrollArea>
      </section>
    </div>
  );
};

export default App;
