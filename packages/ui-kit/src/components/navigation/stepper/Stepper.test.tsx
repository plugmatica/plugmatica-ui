import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Stepper } from "./Stepper";
import type { StepItem } from "./types";

const items: StepItem[] = [
  { key: "one", title: "Step 1", description: "Description 1" },
  { key: "two", title: "Step 2", description: "Description 2" },
  { key: "three", title: "Step 3", description: "Description 3" },
];

describe("Stepper", () => {
  it("uses ordered-list structure and value/defaultValue/onValueChange for the active step", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Stepper items={items} value={1} onValueChange={onValueChange} />,
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("button", { name: /Step 2/ })).toHaveAttribute(
      "aria-current",
      "step",
    );
    rerender(<Stepper items={items} value={2} onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: /Step 3/ })).toHaveAttribute(
      "aria-current",
      "step",
    );

    await user.click(screen.getByRole("button", { name: /Step 1/ }));
    expect(onValueChange).toHaveBeenCalledWith(0);
  });

  it("updates itself in uncontrolled interactive mode", async () => {
    const user = userEvent.setup();
    render(
      <Stepper
        items={items}
        defaultValue={0}
        onValueChange={() => undefined}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Step 2/ }));
    expect(screen.getByRole("button", { name: /Step 2/ })).toHaveAttribute(
      "aria-current",
      "step",
    );
  });

  it("blocks whole-component and item disabled activation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const disabledItems = [items[0], { ...items[1], disabled: true }, items[2]];
    const { rerender } = render(
      <Stepper items={disabledItems} onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("button", { name: /Step 2/ })).toBeDisabled();

    rerender(<Stepper items={items} disabled onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: /Step 1/ })).toBeDisabled();
    await user.keyboard("{Tab}{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("rejects an invalid active index", () => {
    expect(() => render(<Stepper items={items} value={3} />)).toThrow(
      RangeError,
    );
  });

  it("preserves explicit status overrides and exposes localized status text", () => {
    render(<Stepper items={[{ title: "Broken", status: "error" }]} />);
    expect(screen.getByText("Broken").closest("[data-status]")).toHaveAttribute(
      "data-status",
      "error",
    );
    expect(screen.getByText("Error")).toHaveClass("sr-only");
  });
});

describe("Stepper regression cases", () => {
  it("remains a semantic non-interactive list without onValueChange", () => {
    const { container } = render(
      <Stepper items={items} value={1} aria-label="Setup progress" />,
    );
    expect(
      screen.getByRole("list", { name: "Setup progress" }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll(".pm-stepper button")).toHaveLength(0);
    expect(
      container.querySelector('[aria-current="step"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll(".pm-stepper-control[aria-disabled]"),
    ).toHaveLength(0);
  });

  it("preserves size, direction, rest attributes, custom icons and marker suppression", () => {
    const { container } = render(
      <Stepper
        items={[
          { key: "custom", title: "Custom", icon: <span>★</span> },
          { key: "rest", title: "Rest" },
        ]}
        size="lg"
        direction="vertical"
        showStepNumbers={false}
        className="custom-stepper"
        style={{ maxWidth: 420 }}
        data-testid="workflow"
      />,
    );
    const list = screen.getByTestId("workflow");
    expect(list).toHaveAttribute("data-size", "lg");
    expect(list).toHaveAttribute("data-direction", "vertical");
    expect(list).toHaveClass("custom-stepper");
    expect(list).toHaveStyle({ maxWidth: "420px" });
    expect(container.querySelectorAll(".pm-stepper-number")).toHaveLength(0);
    expect(screen.getByText("★")).toBeInTheDocument();
  });

  it("lets native keyboard actions reach enabled steps but not disabled steps", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Stepper
        items={[items[0], { ...items[1], disabled: true }, items[2]]}
        value={0}
        onValueChange={onValueChange}
      />,
    );
    const first = screen.getByRole("button", { name: /Step 1/ });
    first.focus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(0);
    await user.keyboard("{Tab}");
    expect(screen.getByRole("button", { name: /Step 3/ })).toHaveFocus();
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(onValueChange).not.toHaveBeenCalledWith(1);
  });

  it("retains one announced current step when item statuses are derived", () => {
    const { container } = render(<Stepper items={items} value={1} />);
    expect(container.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    expect(
      container.querySelectorAll('[data-status="completed"]'),
    ).toHaveLength(1);
    expect(container.querySelectorAll('[data-status="active"]')).toHaveLength(
      1,
    );
    expect(container.querySelectorAll('[data-status="pending"]')).toHaveLength(
      1,
    );
  });
});
