import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./Sheet";

describe("SheetContent", () => {
  it("renders the standard overlay by default", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Details</SheetTitle>
          <SheetDescription>Inspect the selected item.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="sheet-overlay"]'),
    ).toBeInTheDocument();
  });

  it("supports authoring size, close affordance and scrollable body composition", () => {
    render(
      <Sheet open>
        <SheetContent size="lg" closeButton closeButtonLabel="Close authoring">
          <SheetHeader>
            <SheetTitle>Create connection</SheetTitle>
            <SheetDescription>Configure the connection.</SheetDescription>
          </SheetHeader>
          <SheetBody>Long form</SheetBody>
        </SheetContent>
      </Sheet>,
    );

    const dialog = screen.getByRole("dialog", { name: "Create connection" });
    expect(dialog).toHaveAttribute("data-size", "lg");
    expect(dialog).toHaveAttribute("data-has-close", "true");
    expect(
      screen.getByRole("button", { name: "Close authoring" }),
    ).toBeInTheDocument();
    expect(document.querySelector('[data-slot="sheet-body"]')).toHaveTextContent(
      "Long form",
    );
  });

  it("supports an accessible title without a visible header and a standard close button", () => {
    render(
      <Sheet open>
        <SheetContent closeButton aria-describedby={undefined}>
          <SheetTitle className="sr-only">Search settings</SheetTitle>
          <SheetBody><input aria-label="Search" /></SheetBody>
        </SheetContent>
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Search settings" });
    expect(dialog.querySelector('[data-slot="sheet-header"]')).toBeNull();
    expect(dialog).toHaveAttribute("data-has-close", "true");
    expect(screen.getByRole("textbox", { name: "Search" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("supports non-modal tooling panels without a backdrop and exposes the portal wrapper", () => {
    render(
      <Sheet open modal={false}>
        <SheetContent showOverlay={false} portalClassName="tooling-portal">
          <SheetTitle>Devtools</SheetTitle>
          <SheetDescription>
            Inspect the application without covering it.
          </SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(
      screen.getByRole("dialog", { name: "Devtools" }),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="sheet-overlay"]'),
    ).not.toBeInTheDocument();
    expect(document.querySelector(".tooling-portal")).toBeInTheDocument();
  });
});
