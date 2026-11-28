import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Gaps from "./demo/gaps";
import Tracks from "./demo/tracks";
import Balanced from "./demo/balanced";
import Responsive from "./demo/responsive";

describe("Grid documentation demos", () => {
  it("changes fixed columns without changing the owner card order", () => {
    const { container } = render(<Basic />);
    const select = screen.getByLabelText("Fixed columns");
    fireEvent.change(select, { target: { value: "3" } });
    const grid = container.querySelector('.pm-grid[data-layout="fixed"]');
    expect(grid?.getAttribute("data-cols")).toBe("3");
    expect(within(grid as HTMLElement).getByText("Orders")).toBeTruthy();
    expect(within(grid as HTMLElement).getByText("Customers")).toBeTruthy();
  });

  it("changes spacing tokens on the actual grid", () => {
    const { container } = render(<Gaps />);
    fireEvent.change(screen.getByLabelText("Gap preset"), { target: { value: "xl" } });
    expect(container.querySelector('.pm-grid[data-gap="xl"]')).toBeTruthy();
    expect(screen.getByText("--pm-space-8")).toBeTruthy();
  });

  it("applies a structured-grid field locally and retains its help relationship", () => {
    const { container } = render(<Tracks />);
    const input = screen.getByRole("textbox", { name: "Value" });
    expect(input.getAttribute("aria-describedby")).toBeTruthy();
    fireEvent.change(input, { target: { value: "42" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText(/Applied 42 to this local example/)).toBeTruthy();
    expect(container.querySelector('.pm-grid-item[data-pm-grid-span="full"]')).toBeTruthy();
  });

  it("adds and removes cards in the live balanced collection", () => {
    const { container } = render(<Balanced />);
    const cards = () => container.querySelectorAll('.pm-grid[data-layout="balanced"] .pm-card');
    expect(cards().length).toBe(7);
    fireEvent.click(screen.getByRole("button", { name: "Add item" }));
    expect(cards().length).toBe(8);
    fireEvent.click(screen.getByRole("button", { name: "Remove item" }));
    expect(cards().length).toBe(7);
    expect(screen.getByText("7 live items")).toBeTruthy();
  });

  it("changes the requested adaptive container width without changing the viewport", () => {
    const { container } = render(<Responsive />);
    const slider = screen.getByRole("slider", { name: /Requested preview width/ });
    fireEvent.change(slider, { target: { value: "980" } });
    const controlled = container.querySelector('[style*="width: 980px"]');
    expect(controlled).toBeTruthy();
    expect(container.querySelector('.pm-grid[data-layout="auto-fit"]')).toBeTruthy();
    expect(container.querySelector('.pm-grid[data-layout="fluid"]')).toBeTruthy();
  });
});
