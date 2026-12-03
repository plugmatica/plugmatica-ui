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
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/**
 * Sheets from different sides.
 */
const App = () => (
  <Stack direction="row" wrap gap="md">
    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" variant="outlined">
          From left
        </Button>
      </SheetTrigger>
      <SheetContent side="left" closeButton>
        <SheetHeader>
          <SheetTitle>Left sheet</SheetTitle>
          <SheetDescription>
            Left-aligned reference panel with an accessible close affordance.
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          <Typography.Text as="p" size="sm">
            Keep supporting information within reach.
          </Typography.Text>
        </SheetBody>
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
          <SheetDescription>
            Top panel for contextual information.
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          <Typography.Text as="p" size="sm">
            Press Escape or the close control to dismiss this overlay.
          </Typography.Text>
        </SheetBody>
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
        <SheetBody>
          <Typography.Text as="p" size="sm">
            The modal background cannot be edited until this sheet closes.
          </Typography.Text>
        </SheetBody>
      </SheetContent>
    </Sheet>
  </Stack>
);

export default App;
