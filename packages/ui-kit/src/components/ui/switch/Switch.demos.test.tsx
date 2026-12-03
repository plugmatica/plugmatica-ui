import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Primitive from "./demo/primitive";
import States from "./demo/states";
import Described from "./demo/with-description";

describe("Switch demos", () => {
  it("controlled basic switch shows owner state after a click", async () => {
    render(<Basic />);
    const toggle = screen.getByRole("switch", {
      name: "Show activity summaries",
    });
    expect(screen.getByRole("status")).toHaveTextContent("are on");
    await userEvent.setup().click(toggle);
    expect(screen.getByRole("status")).toHaveTextContent("are off");
  });

  it("bare switch has an explicit accessible name and live state", async () => {
    render(<Primitive />);
    const toggle = screen.getByRole("switch", {
      name: "Enable compact alert indicators",
    });
    await userEvent.setup().click(toggle);
    expect(screen.getByRole("status")).toHaveTextContent("indicators: on");
  });

  it("disabled state examples stay locked while editable selection changes", async () => {
    render(<States />);
    const user = userEvent.setup();
    const lockedOn = screen.getByRole("switch", { name: "Disabled while on" });
    const lockedOff = screen.getByRole("switch", {
      name: "Disabled while off",
    });
    expect(lockedOn).toBeDisabled();
    expect(lockedOff).toBeDisabled();
    await user.click(screen.getByRole("switch", { name: "Editable setting" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Editable setting: on",
    );
    await user.click(screen.getByText("Disabled while on"));
    expect(lockedOn).toHaveAttribute("aria-checked", "true");
    expect(lockedOff).toHaveAttribute("aria-checked", "false");
  });

  it("description-aware form previews owner submit and clears stale confirmation", async () => {
    render(<Described />);
    const user = userEvent.setup();
    const control = screen.getByRole("switch", { name: "Email notifications" });
    expect(control.getAttribute("aria-describedby")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Preview saved setting" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Weekly digest selected",
      ),
    );
    await user.click(control);
    await waitFor(() =>
      expect(control).toHaveAttribute("aria-checked", "false"),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Choose a setting");
    await user.click(
      screen.getByRole("button", { name: "Preview saved setting" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Weekly digest paused",
      ),
    );
  });
});
