import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, it, expect } from "vitest";
import { Kbd } from "./Kbd";

describe("Kbd component", () => {
  it("defaults to the medium, neutral shortcut and splits a plus-delimited string", () => {
    const { container } = render(<Kbd>Cmd+K</Kbd>);
    const root = container.querySelector('[data-slot="kbd"]');
    expect(root?.tagName.toLowerCase()).toBe("kbd");
    expect(root).toHaveAttribute("data-variant", "default");
    expect(root).toHaveAttribute("data-size", "md");
    expect(root?.querySelectorAll(".pm-kbd-key")).toHaveLength(2);
    expect(screen.getByText("Cmd")).toBeInTheDocument();
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.getByText("+")).toBeInTheDocument();
  });

  it("retains the original text without parsing when autoParse is disabled", () => {
    const { container } = render(<Kbd autoParse={false}>Cmd+K</Kbd>);
    expect(screen.getByText("Cmd+K")).toBeInTheDocument();
    expect(container.querySelectorAll(".pm-kbd-key")).toHaveLength(0);
  });

  it("supports a literal custom separator and trims segments", () => {
    const { container } = render(<Kbd separator=" - ">Ctrl - Shift - P</Kbd>);
    expect(container.querySelectorAll(".pm-kbd-key")).toHaveLength(3);
    expect(screen.getByText("Ctrl")).toBeInTheDocument();
    expect(screen.getByText("Shift")).toBeInTheDocument();
    expect(screen.getByText("P")).toBeInTheDocument();
    expect(container.querySelectorAll(".pm-kbd-separator")).toHaveLength(2);
  });

  it("forwards ref, caller classes and native ARIA/data attributes", () => {
    const ref = React.createRef<HTMLElement>();
    const { container } = render(
      <Kbd
        ref={ref}
        className="consumer"
        size="lg"
        variant="warning"
        aria-label="Control plus K"
        data-testid="shortcut"
        title="Shortcut"
      >
        Ctrl+K
      </Kbd>,
    );
    expect(ref.current).toBe(container.querySelector('[data-slot="kbd"]'));
    expect(ref.current).toHaveClass("pm-kbd", "consumer");
    expect(ref.current).toHaveAttribute("data-size", "lg");
    expect(ref.current).toHaveAttribute("data-variant", "warning");
    expect(ref.current).toHaveAttribute("aria-label", "Control plus K");
    expect(ref.current).toHaveAttribute("title", "Shortcut");
  });

  it("preserves manual nested elements instead of converting them into shortcut strings", () => {
    const { container } = render(
      <Kbd autoParse={false} aria-label="Shift plus J">
        <kbd className="pm-kbd-key">Shift</kbd>
        <span className="pm-kbd-separator">+</span>
        <kbd className="pm-kbd-key">J</kbd>
      </Kbd>,
    );
    expect(container.querySelectorAll(".pm-kbd-key")).toHaveLength(2);
    expect(container.querySelectorAll(".pm-kbd-separator")).toHaveLength(1);
    expect(container.querySelector('[data-slot="kbd"]')).toHaveAttribute(
      "aria-label",
      "Shift plus J",
    );
  });

  it("renders explicit keys including literal separators without parsing or leaking props", () => {
    const { container, rerender } = render(
      <Kbd keys={["Ctrl", "+"]} wrap>
        Ignored
      </Kbd>,
    );
    const root = container.querySelector('[data-slot="kbd"]');
    expect(
      Array.from(root?.querySelectorAll(".pm-kbd-key") ?? []).map(
        (key) => key.textContent,
      ),
    ).toEqual(["Ctrl", "+"]);
    expect(root).toHaveAttribute("data-wrap", "true");
    expect(root).not.toHaveAttribute("keys");
    expect(root).not.toHaveAttribute("wrap");
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
    rerender(<Kbd keys={["+"]} />);
    expect(container.querySelectorAll("kbd")).toHaveLength(1);
    expect(root).toHaveTextContent("+");
    expect(root).not.toHaveAttribute("data-wrap");
    rerender(<Kbd data-wrap="true">LongKey</Kbd>);
    expect(root).toHaveAttribute("data-wrap", "true");
  });

  it("does not create an interactive control by itself", () => {
    const { container } = render(<Kbd>Enter</Kbd>);
    expect(
      container.querySelector("button, input, [role=button], [tabindex]"),
    ).toBeNull();
  });
});

describe("Kbd long-content resilience", () => {
  it("treats an empty separator as one keycap rather than one per character", () => {
    const { container } = render(<Kbd separator="">FnKey</Kbd>);
    expect(container.querySelectorAll(".pm-kbd-key")).toHaveLength(0);
    expect(container.querySelectorAll("kbd")).toHaveLength(1);
    expect(container.querySelectorAll(".pm-kbd-separator")).toHaveLength(0);
    expect(screen.getByText("FnKey")).toBeInTheDocument();
  });
});

it.each([
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
] as const)("renders %s without a nested single keycap", (variant) => {
  const { container, rerender } = render(<Kbd variant={variant}>Esc</Kbd>);
  expect(container.querySelectorAll("kbd")).toHaveLength(1);
  expect(container.querySelector("kbd")).toHaveAttribute(
    "data-variant",
    variant,
  );
  rerender(
    <Kbd variant={variant} autoParse={false}>
      Ctrl+S
    </Kbd>,
  );
  expect(container.querySelectorAll("kbd")).toHaveLength(1);
  expect(container.querySelector("kbd")).toHaveAttribute(
    "data-variant",
    variant,
  );
});
