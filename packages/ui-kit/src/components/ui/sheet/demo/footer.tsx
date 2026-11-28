"use client";

import * as React from "react";
import {
  Button, Input, Sheet, SheetBody, SheetClose, SheetContent,
  SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@plugmatica/ui-kit";

/** Unlike the modal authoring sheet, this inspector leaves the page interactive. */
const App = () => {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("Operations");
  const [workspace, setWorkspace] = React.useState("Operations");
  return (
    <div className="space-y-3">
      <p className="text-sm">Workspace preview: <strong>{workspace}</strong></p>
      <Sheet modal={false} open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outlined">Open non-modal inspector</Button>
        </SheetTrigger>
        <SheetContent showOverlay={false} side="right" size="sm" closeButton>
          <SheetHeader>
            <SheetTitle>Workspace inspector</SheetTitle>
            <SheetDescription>
              This non-modal panel leaves the page usable. Changes update the local preview only.
            </SheetDescription>
          </SheetHeader>
          <SheetBody className="space-y-3">
            <label htmlFor="demo-inspector-name" className="text-sm font-medium">Workspace name</label>
            <Input id="demo-inspector-name" value={draft} onChange={(event) => setDraft(event.target.value)} />
          </SheetBody>
          <SheetFooter>
            <SheetClose asChild>
              <Button type="button" variant="outlined">Close without applying</Button>
            </SheetClose>
            <Button
              type="button"
              onClick={() => { setWorkspace(draft.trim() || "Untitled workspace"); setOpen(false); }}
            >
              Apply to preview
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <p role="status" className="text-sm text-muted-foreground">
        {open ? "Inspector open; edit and apply or close it." : "Inspector closed; the preview remains available."}
      </p>
    </div>
  );
};

export default App;
