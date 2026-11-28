import { ScrollArea } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => (
  <section role="region" aria-label="Two-dimensional scrollable schedule">
    <ScrollArea
      orientation="both"
      showShadow
      className="h-48 w-64 max-w-full rounded-md border border-border"
    >
      {/* Deliberately larger than the viewport on both axes: demo-only geometry. */}
      <div className="grid grid-cols-5 gap-3 p-4" style={{ width: "500px", height: "500px" }}>
        {Array.from({ length: 25 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-center rounded border border-border bg-muted text-xs"
          >
            Row {Math.floor(i / 5) + 1}, Col {(i % 5) + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
    <p className="mt-2 text-sm text-muted-foreground">Scroll in both directions to inspect the schedule.</p>
  </section>
);

export default App;
