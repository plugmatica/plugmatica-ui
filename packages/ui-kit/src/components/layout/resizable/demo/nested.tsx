import * as React from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** Nested axes have independent percentages and constraints. */
const App: React.FC = () => (
  <div className="space-y-2">
    <p className="text-sm text-muted-foreground">
      The outer inspector stays between 20% and 40% of the width. Resize
      the editor and console independently along the vertical axis.
    </p>
    <div className="h-[400px] w-full overflow-hidden rounded-lg border">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize="30%" maxSize="40%" minSize="20%">
          <div className="flex h-full min-w-0 items-center justify-center bg-muted/50 p-4">
            <span className="font-semibold">Inspector</span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize inspector and workspace" />
        <ResizablePanel defaultSize="70%" minSize="40%">
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize="60%" minSize="25%">
              <div className="flex h-full items-center justify-center bg-primary/10 p-4">
                <span className="font-semibold">Editor</span>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize editor and console" />
            <ResizablePanel defaultSize="40%" minSize="20%">
              <div className="flex h-full items-center justify-center bg-secondary/10 p-4">
                <span className="font-semibold">Console</span>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  </div>
);

export default App;
