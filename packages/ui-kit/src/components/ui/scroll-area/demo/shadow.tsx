import { ScrollArea } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  return (
    <ScrollArea
      showShadow
      className="h-48 w-64 rounded-md border border-border"
    >
      <div className="p-4">
        <h4 className="mb-4 text-sm font-medium leading-none text-primary">
          Shadow Overlay Example
        </h4>
        <p className="text-sm text-muted-foreground mb-4">
          Scroll to see the shadow overlays appear/disappear at the boundaries.
        </p>
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="py-2 border-b border-border/50 last:border-0 text-sm"
          >
            List Item {i + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};

export default App;
