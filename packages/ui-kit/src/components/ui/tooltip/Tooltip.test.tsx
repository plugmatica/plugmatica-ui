import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipProvider } from "./Tooltip";

describe("Tooltip", () => {
  it("keeps the trigger without tooltip semantics when disabled", () => {
    render(
      <TooltipProvider>
        <Tooltip disabled content="Disabled message">
          <button>Trigger</button>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(screen.getByRole("button", { name: "Trigger" })).toBeInTheDocument();
    expect(screen.queryByText("Disabled message")).not.toBeInTheDocument();
  });

  it("preserves a numeric zero as real tooltip content", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip content={0}>
          <button>Warnings</button>
        </Tooltip>
      </TooltipProvider>,
    );
    const button = screen.getByRole("button", { name: "Warnings" });
    await user.hover(button);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("0");
  });

  it("supports a keyboard-focus trigger", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip content="Accessible hint">
          <button>Help</button>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Help" })).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Accessible hint",
    );
  });
});
