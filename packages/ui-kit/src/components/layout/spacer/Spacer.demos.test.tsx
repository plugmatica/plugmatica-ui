import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HorizontalDemo from "./demo/horizontal";
import VerticalDemo from "./demo/vertical";
import NestedDemo from "./demo/nested";

describe("Spacer documentation examples", () => {
  it("keeps token spacing fixed while the local progress state changes", () => {
    const { container } = render(<HorizontalDemo />);
    expect(
      container.querySelector('[data-slot="spacer"][data-axis="x"]'),
    ).toHaveAttribute("data-size", "md");
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Complete");
    expect(
      container.querySelector('.pm-stack[data-justify="between"]'),
    ).toBeInTheDocument();
  });

  it("keeps all three vertical gaps when the check count updates", () => {
    const { container } = render(<VerticalDemo />);
    const gaps = Array.from(
      container.querySelectorAll('[data-slot="spacer"][data-axis="y"]'),
    );
    expect(gaps.map((gap) => gap.getAttribute("data-size"))).toEqual([
      "sm",
      "md",
      "lg",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Run local check" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 local check completed",
    );
  });

  it("retains a unique accessible disclosure in every nested example", () => {
    render(
      <>
        <NestedDemo />
        <NestedDemo />
      </>,
    );
    const [first, second] = screen.getAllByRole("button", { name: "Details" });
    expect(first.getAttribute("aria-controls")).not.toBe(
      second.getAttribute("aria-controls"),
    );
    fireEvent.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(second).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Atlas is active");
    fireEvent.click(first);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
