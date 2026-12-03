"use client";

import * as React from "react";
import {
  Button,
  Input,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Unlike the modal authoring sheet, this inspector leaves the page interactive. */
const App = () => {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("Operations");
  const [workspace, setWorkspace] = React.useState("Operations");
  return (
    <Stack align="start" gap="md">
      <Typography.Text size="sm">
        Workspace preview:{" "}
        <Typography.Text size="sm" weight="semibold">
          {workspace}
        </Typography.Text>
      </Typography.Text>
      <Sheet modal={false} open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outlined">Open non-modal inspector</Button>
        </SheetTrigger>
        <SheetContent showOverlay={false} side="right" size="sm" closeButton>
          <SheetHeader>
            <SheetTitle>Workspace inspector</SheetTitle>
            <SheetDescription>
              This non-modal panel leaves the page usable. Changes update the
              local preview only.
            </SheetDescription>
          </SheetHeader>
          <SheetBody>
            <Stack gap="sm">
              <Typography.Text
                as="label"
                htmlFor="demo-inspector-name"
                size="sm"
                weight="medium"
              >
                Workspace name
              </Typography.Text>
              <Input
                id="demo-inspector-name"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
            </Stack>
          </SheetBody>
          <SheetFooter>
            <SheetClose asChild>
              <Button type="button" variant="outlined">
                Close without applying
              </Button>
            </SheetClose>
            <Button
              type="button"
              onClick={() => {
                setWorkspace(draft.trim() || "Untitled workspace");
                setOpen(false);
              }}
            >
              Apply to preview
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {open
          ? "Inspector open; edit and apply or close it."
          : "Inspector closed; the preview remains available."}
      </Typography.Text>
    </Stack>
  );
};

export default App;
