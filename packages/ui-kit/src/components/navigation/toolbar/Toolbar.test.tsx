import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Toolbar, type ToolbarItem } from "./Toolbar";

describe("Toolbar Component", () => {
  it("renders structured actions and delegates execution to onAction", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const items: ToolbarItem[] = [
      { type: "action", key: "action-1", label: "Action 1" },
    ];

    render(<Toolbar items={items} onAction={onAction} />);

    const button = screen.getByRole("button", { name: "Action 1" });
    expect(button).toHaveAttribute("data-pm-extension-surface", "action");
    expect(button).toHaveAttribute("data-pm-extension-key", "action-1");

    await user.click(button);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0]?.[0]).toMatchObject({ key: "action-1" });
  });

  it("renders toggle items with stable semantic identities", async () => {
    const user = userEvent.setup();
    const onToggleChange = vi.fn();
    const items: ToolbarItem[] = [
      { type: "toggle", key: "pin", label: "Pin", pressed: false },
    ];

    render(<Toolbar items={items} onToggleChange={onToggleChange} />);

    const toggle = screen.getByRole("button", { name: "Pin" });
    expect(toggle).toHaveAttribute("data-pm-extension-key", "pin");
    await user.click(toggle);
    expect(onToggleChange).toHaveBeenCalledWith(
      expect.objectContaining({ key: "pin" }),
      true,
    );
  });

  it("namespaces group choices by the group key", () => {
    const items: ToolbarItem[] = [
      {
        type: "group",
        key: "format",
        selectionType: "multiple",
        value: [],
        items: [{ key: "bold", label: "Bold" }],
      },
    ];

    render(<Toolbar items={items} />);
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute(
      "data-pm-extension-key",
      "format.bold",
    );
  });

  it("rejects duplicate declarative item identities", () => {
    const items: ToolbarItem[] = [
      { type: "action", key: "refresh", label: "Refresh" },
      { type: "toggle", key: "refresh", label: "Auto refresh" },
    ];

    expect(() => render(<Toolbar items={items} />)).toThrow(
      "Toolbar: duplicate item key 'refresh'.",
    );
  });

  it("renders keyed separators", () => {
    const items: ToolbarItem[] = [
      { type: "action", key: "first", label: "B1" },
      { type: "separator", key: "split" },
      { type: "action", key: "second", label: "B2" },
    ];

    const { container } = render(<Toolbar items={items} />);
    const separator = container.querySelector('[data-orientation="vertical"]');
    expect(separator).toBeInTheDocument();
  });
});
