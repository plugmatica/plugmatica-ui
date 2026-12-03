import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Semantic from "./demo/semantic";
import Vertical from "./demo/vertical";

describe("Separator demos", () => {
  it("basic contains an actual horizontal separator between two sections", () => {
    render(<Basic />);
    expect(screen.getByText("Section one")).toBeInTheDocument();
    expect(screen.getByText("Section two")).toBeInTheDocument();
    expect(screen.getByRole("separator")).toHaveAttribute(
      "data-orientation",
      "horizontal",
    );
  });
  it("semantic example toggles the live separator accessibility state", () => {
    const { container } = render(<Semantic />);
    const separator = screen.getByRole("separator", {
      name: "Account and security boundary",
    });
    expect(separator).not.toHaveAttribute("aria-hidden");
    fireEvent.click(
      screen.getByRole("button", { name: "Use decorative separator" }),
    );
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="separator"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Decorative");
    fireEvent.click(
      screen.getByRole("button", { name: "Use semantic separator" }),
    );
    expect(
      screen.getByRole("separator", { name: "Account and security boundary" }),
    ).toBeInTheDocument();
  });
  it("vertical example compares fixed toolbar separator with stretched content", () => {
    const { container } = render(<Vertical />);
    const fixed = container.querySelector(
      '[data-orientation="vertical"]:not([data-stretch])',
    );
    const stretched = container.querySelector(
      '[data-orientation="vertical"][data-stretch]',
    );
    expect(fixed).toHaveAttribute("aria-hidden", "true");
    expect(stretched).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: "Activity" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Activity: recent account events.",
    );
    expect(screen.getByRole("button", { name: "Activity" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Overview" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Overview: latest account summary.",
    );
  });
});
