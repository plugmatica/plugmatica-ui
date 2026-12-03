import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Combinations from "./demo/combinations";
import Sizes from "./demo/sizes";
import Variants from "./demo/variants";

describe("Kbd documentation demonstrations", () => {
  it("shows contextual action hints while host buttons own the interaction", () => {
    render(<Basic />);
    fireEvent.click(screen.getByRole("button", { name: /Open search/ }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "search panel would open",
    );
    fireEvent.click(screen.getByRole("button", { name: /Show help/ }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "help panel would open",
    );
  });

  it("handles shortcut keys on its focusable owner and announces feedback", () => {
    render(<Combinations />);
    const region = screen.getByRole("group", {
      name: "Keyboard shortcut practice",
    });
    expect(region).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(region, { key: "j", altKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Alt + J detected");
    fireEvent.keyDown(region, { key: "J", shiftKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Shift + J detected");
    fireEvent.keyDown(region, { key: "k", ctrlKey: true });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Control/Command + K detected",
    );
  });

  it("shows all three size presets and a scrollable long-label example", () => {
    const { container } = render(<Sizes />);
    for (const size of ["sm", "md", "lg"]) {
      expect(
        container.querySelector(`.pm-kbd[data-size="${size}"]`),
      ).not.toBeNull();
    }
    expect(
      screen.getByText("SuperLongShortcutIdentifierWithoutSpaces"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Long shortcut" }),
    ).toBeInTheDocument();
  });

  it("shows seven static variants and changes the selected keycap", async () => {
    const { container } = render(<Variants />);
    expect(
      container.querySelectorAll('.pm-kbd[data-variant="success"]'),
    ).toHaveLength(1);
    fireEvent.click(
      screen.getByRole("combobox", { name: "Preview a semantic variant" }),
    );
    fireEvent.click(await screen.findByRole("option", { name: "danger" }));
    expect(screen.getByRole("status")).toHaveTextContent("Selected: danger");
    expect(
      container.querySelectorAll('.pm-kbd[data-variant="danger"]'),
    ).toHaveLength(2);
  });
});
