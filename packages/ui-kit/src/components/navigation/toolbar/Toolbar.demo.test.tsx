import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ToolbarBasicDemo from "./demo/basic";
import ToolbarEditorDemo from "./demo/full";
import ToolbarStatesDemo from "./demo/states";

describe("Toolbar documented interactions", () => {
  it("changes multiple choice state and saves it locally", async () => {
    const user = userEvent.setup();
    render(<ToolbarBasicDemo />);
    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(screen.getByText(/Active formats: bold/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Saved local formatting: bold",
      ),
    );
    await user.click(screen.getByRole("button", { name: "Clear formatting" }));
    expect(screen.getByText(/Active formats: none/)).toBeVisible();
  });

  it("supports real undo/redo and disables unavailable history actions", async () => {
    const user = userEvent.setup();
    render(<ToolbarEditorDemo />);
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Align center" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("center aligned"),
    );
    expect(screen.getByText(/A local editor preview/)).toHaveAttribute(
      "data-text-align",
      "center",
    );
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("left aligned"),
    );
    await user.click(screen.getByRole("button", { name: "Redo" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("center aligned"),
    );
  });

  it("executes enabled actions, toggles pressed state and ignores disabled ones", async () => {
    const user = userEvent.setup();
    render(<ToolbarStatesDemo />);
    expect(
      screen.getByRole("button", { name: "Locked (unavailable)" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Notify" }));
    await user.click(screen.getByRole("button", { name: "Pin" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Record pinned; local notifications: 1",
      ),
    );
    expect(screen.getByRole("button", { name: "Pin" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
