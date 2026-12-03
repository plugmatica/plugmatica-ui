import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ControlledDemo from "./demo/controlled";
import EditableDemo from "./demo/basic";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Popover,
  PopoverAnchor,
  PopoverTrigger,
  PopoverContent,
} from "./Popover";

describe("Popover Radix integration", () => {
  it("opens a portalled surface, closes with Escape and restores trigger focus", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open settings</PopoverTrigger>
        <PopoverContent>
          <button>Save settings</button>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Open settings" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save settings" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
  });

  it("preserves external anchor control and close callbacks", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = React.useState(false);
      return (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <button
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              Preferences
            </button>
          </PopoverAnchor>
          <PopoverContent onCloseAutoFocus={(event) => event.preventDefault()}>
            <button onClick={() => setOpen(false)}>Apply</button>
          </PopoverContent>
        </Popover>
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Preferences" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });
});

describe("Controlled Popover demo", () => {
  it("applies a registered Select value and closes the controlled popup", async () => {
    render(<ControlledDemo />);
    const anchor = screen.getByRole("button", { name: "Edit preferences" });
    fireEvent.click(anchor);
    const preference = await screen.findByRole("combobox", {
      name: "Notification preference",
    });
    fireEvent.click(preference);
    fireEvent.click(
      await screen.findByRole("option", { name: "Do not disturb" }),
    );
    await waitFor(() => expect(preference).toHaveTextContent("Do not disturb"));
    fireEvent.click(screen.getByRole("button", { name: "Apply preference" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Saved locally: Do not disturb; open: false",
    );
  });
});

describe("Editable Popover demo", () => {
  it("associates public labels with inputs and updates the local preview", async () => {
    const user = userEvent.setup();
    render(<EditableDemo />);
    const trigger = screen.getByRole("button", {
      name: "Edit layer dimensions",
    });
    await user.click(trigger);
    const width = await screen.findByRole("textbox", { name: "Width" });
    const height = screen.getByRole("textbox", { name: "Height" });
    fireEvent.change(width, { target: { value: "80%" } });
    fireEvent.change(height, { target: { value: "40px" } });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Draft layer: 80% × 40px",
    );
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
  });
});
