import * as React from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@plugmatica/ui-kit";

/** A minimal split view; drag the separator or focus it and use arrow keys. */
const App: React.FC = () => (
  <div className="space-y-2">
    <p className="text-sm text-muted-foreground">
      Drag the divider, or focus it with Tab and press Left/Right Arrow.
    </p>
    <div className="h-[200px] w-full overflow-hidden rounded-lg border">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize="50%" minSize="20%">
          <div className="flex h-full min-w-0 items-center justify-center bg-muted/50 p-4">
            <span className="font-semibold">Files</span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize files and preview" />
        <ResizablePanel defaultSize="50%" minSize="20%">
          <div className="flex h-full min-w-0 items-center justify-center bg-muted/30 p-4">
            <span className="font-semibold">Preview</span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  </div>
);

export default App;
