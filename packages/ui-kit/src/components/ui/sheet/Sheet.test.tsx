import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AuthoringDemo from "./demo/basic";
import InspectorDemo from "./demo/footer";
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
    expect(
      document.querySelector('[data-slot="sheet-body"]'),
    ).toHaveTextContent("Long form");
  });

  it("supports an accessible title without a visible header and a standard close button", () => {
    render(
      <Sheet open>
        <SheetContent closeButton aria-describedby={undefined}>
          <SheetTitle className="sr-only">Search settings</SheetTitle>
          <SheetBody>
            <input aria-label="Search" />
          </SheetBody>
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

describe("Sheet authoring demo", () => {
  it("keeps an invalid draft open and submits registered values", async () => {
    render(<AuthoringDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Create connection" }));
    const name = await screen.findByRole("textbox", {
      name: /Connection name/,
    });
    const host = screen.getByRole("textbox", { name: /Host/ });
    fireEvent.change(name, { target: { value: "   " } });
    fireEvent.change(host, { target: { value: "reports.example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    expect(
      await screen.findByText("Connection name is required."),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.change(name, { target: { value: "Quarterly reporting" } });
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Created local draft: Quarterly reporting (reports.example.com)",
    );
  });
});

describe("Sheet non-modal inspector demo", () => {
  it("keeps its labelled editable field and only applies on confirmation", async () => {
    render(<InspectorDemo />);
    const trigger = screen.getByRole("button", {
      name: "Open non-modal inspector",
    });
    fireEvent.click(trigger);
    const name = await screen.findByRole("textbox", { name: "Workspace name" });
    expect(
      document.querySelector('[data-slot="sheet-overlay"]'),
    ).not.toBeInTheDocument();
    fireEvent.change(name, { target: { value: "Finance" } });
    expect(screen.getByText("Operations")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Apply to preview" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Finance")).toBeInTheDocument();
    fireEvent.click(trigger);
    fireEvent.change(
      await screen.findByRole("textbox", { name: "Workspace name" }),
      { target: { value: "Support" } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Close without applying" }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Finance")).toBeInTheDocument();
  });
});
