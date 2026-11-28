import * as React from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** A height-bounded vertical workspace split with a keyboard operable separator. */
const App: React.FC = () => (
  <div className="space-y-2">
    <p className="text-sm text-muted-foreground">
      Drag the horizontal divider, or focus it and use Up/Down Arrow.
    </p>
    <div className="h-[240px] w-full overflow-hidden rounded-lg border">
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel defaultSize="35%" minSize="20%">
          <div className="flex h-full items-center justify-center bg-muted/50 p-4">
            <span className="font-semibold">Query editor</span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize editor and results" />
        <ResizablePanel defaultSize="65%" minSize="20%">
          <div className="flex h-full items-center justify-center bg-muted/30 p-4">
            <span className="font-semibold">Results</span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  </div>
);

export default App;
