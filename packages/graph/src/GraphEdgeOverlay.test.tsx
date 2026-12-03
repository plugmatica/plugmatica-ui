import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { GraphEdgeOverlay } from "./GraphEdgeOverlay";

// Portal mechanics belong to React Flow. This unit test checks our geometry,
// accessible action group, drag isolation and preservation of owner callbacks.
vi.mock("@xyflow/react", () => ({
  EdgeLabelRenderer: ({ children }: { children: React.ReactNode }) => children,
}));

describe("GraphEdgeOverlay", () => {
  it("positions labelled actions and forwards clicks without owning domain behavior", () => {
    const click = vi.fn();
    render(
      <GraphEdgeOverlay
        x={120}
        y={80}
        label="Approved"
        ariaLabel="Connection actions"
      >
        <button onClick={click}>Insert</button>
      </GraphEdgeOverlay>,
    );
    const group = screen.getByRole("group", { name: "Connection actions" });
    expect(group.style.transform).toBe(
      "translate(-50%, -50%) translate(120px, 80px)",
    );
    expect(group.classList.contains("nodrag")).toBe(true);
    expect(group.classList.contains("nopan")).toBe(true);
    expect(screen.getByText("Approved")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Insert" }));
    expect(click).toHaveBeenCalledTimes(1);
  });
  it("renders a zero-valued edge label and keeps its action group", () => {
    render(
      <GraphEdgeOverlay x={0} y={0} label={0} ariaLabel="Branch actions" />,
    );
    expect(screen.getByText("0")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Branch actions" })).toBeTruthy();
  });
  it("does not emit invalid CSS transforms for non-finite graph coordinates", () => {
    render(
      <GraphEdgeOverlay
        x={Number.NaN}
        y={Infinity}
        label="Temporary"
        ariaLabel="Actions"
      />,
    );
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByText("Temporary")).toBeNull();
  });
  it("does not invent an action group for a label-only edge", () => {
    render(<GraphEdgeOverlay x={0} y={0} label="Fallback" />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByText("Fallback")).toBeTruthy();
  });
});
