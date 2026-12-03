import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Collapsible } from "./Collapsible";

describe("Collapsible", () => {
  it("renders trigger and expands content on click", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible trigger={<button type="button">Click me</button>}>
        <div>Hidden content</div>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Click me" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden content")).toBeVisible();
  });

  it("supports keyboard activation and exposes state changes", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <Collapsible
        onOpenChange={change}
        trigger={<button type="button">Advanced</button>}
      >
        <p>Keyboard content</p>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Advanced" });
    await user.tab();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(change).toHaveBeenCalledWith(true);
  });

  it("does not open with a disabled root and trigger", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible
        disabled
        trigger={
          <button type="button" disabled>
            Unavailable
          </button>
        }
      >
        <p>Disabled content</p>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Unavailable" });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
