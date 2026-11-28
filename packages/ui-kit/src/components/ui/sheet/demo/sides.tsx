"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
  SheetTrigger,
  Button,
} from "@plugmatica/ui-kit";

/**
 * Sheets from different sides.
 */
const App = () => (
  <div className="flex flex-wrap gap-3">
    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" variant="outlined">
          From left
        </Button>
      </SheetTrigger>
      <SheetContent side="left" closeButton>
        <SheetHeader>
          <SheetTitle>Left sheet</SheetTitle>
          <SheetDescription>Left-aligned reference panel with an accessible close affordance.</SheetDescription>
        </SheetHeader>
        <SheetBody><p className="text-sm">Keep supporting information within reach.</p></SheetBody>
      </SheetContent>
    </Sheet>

    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" variant="outlined">
          From top
        </Button>
      </SheetTrigger>
      <SheetContent side="top" closeButton>
        <SheetHeader>
          <SheetTitle>Top sheet</SheetTitle>
          <SheetDescription>Top panel for contextual information.</SheetDescription>
        </SheetHeader>
        <SheetBody><p className="text-sm">Press Escape or the close control to dismiss this overlay.</p></SheetBody>
      </SheetContent>
    </Sheet>

    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" variant="outlined">
          From bottom
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" closeButton>
        <SheetHeader>
          <SheetTitle>Bottom sheet</SheetTitle>
          <SheetDescription>
            A bottom presentation for supplemental content.
          </SheetDescription>
        </SheetHeader>
        <SheetBody><p className="text-sm">The modal background cannot be edited until this sheet closes.</p></SheetBody>
      </SheetContent>
    </Sheet>
  </div>
);

export default App;
