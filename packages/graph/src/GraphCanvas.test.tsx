import { render, screen } from "@testing-library/react";
import { TooltipProvider } from "@plugmatica/ui-kit";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { GraphCanvas } from "./GraphCanvas";

// DOM behaviour only: real React Flow geometry/keyboard acceptance requires a
// mounted host with @xyflow/react's own stylesheet and controls.
vi.mock("@xyflow/react", () => ({
  ReactFlow: ({
    children,
    edges,
    defaultNodes,
  }: {
    children: React.ReactNode;
    edges?: Array<{ id: string; className?: string }>;
    defaultNodes?: unknown[];
  }) => (
    <div
      data-testid="flow"
      data-edges={edges?.map((e) => e.className ?? "").join("|") ?? ""}
    >
      <span data-testid="initial-nodes">{defaultNodes?.length ?? 0}</span>
      {children}
    </div>
  ),
  Background: () => <span data-testid="background" />,
  BackgroundVariant: { Dots: "dots" },
  MiniMap: ({ ariaLabel }: { ariaLabel?: string }) => (
    <div data-testid="minimap" aria-label={ariaLabel} />
  ),
  Panel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useNodesInitialized: () => true,
  useReactFlow: () => ({ zoomOut: vi.fn(), zoomIn: vi.fn(), fitView: vi.fn() }),
}));

// GraphCanvas owns viewport controls, but UI Kit intentionally owns one
// TooltipProvider at the host/layout boundary. Mirror that real integration
// contract in isolated component tests instead of changing production code.
function renderGraphCanvas(element: React.ReactElement) {
  return render(element, {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <TooltipProvider>{children}</TooltipProvider>
    ),
  });
}

describe("GraphCanvas", () => {
  it("shows a minimap for an uncontrolled graph with defaultNodes", () => {
    renderGraphCanvas(
      <GraphCanvas
        ariaLabel="Diagram"
        defaultNodes={[{ id: "a", position: { x: 0, y: 0 }, data: {} }]}
      />,
    );
    expect(screen.getByTestId("minimap")).toBeTruthy();
    expect(screen.getByTestId("initial-nodes").textContent).toBe("1");
  });
  it("respects explicit minimap suppression and controlled empty nodes", () => {
    const { rerender } = renderGraphCanvas(
      <GraphCanvas
        ariaLabel="Diagram"
        nodes={[]}
        defaultNodes={[{ id: "a", position: { x: 0, y: 0 }, data: {} }]}
      />,
    );
    expect(screen.queryByTestId("minimap")).toBeNull();
    rerender(
      <GraphCanvas
        ariaLabel="Diagram"
        showMiniMap={false}
        defaultNodes={[{ id: "a", position: { x: 0, y: 0 }, data: {} }]}
      />,
    );
    expect(screen.queryByTestId("minimap")).toBeNull();
  });
  it("decorates invalid controlled edges without losing owner classes and announces status", () => {
    renderGraphCanvas(
      <GraphCanvas
        ariaLabel="Diagram"
        nodes={[]}
        edges={[{ id: "link", source: "a", target: "b", className: "owner" }]}
        invalidEdgeIds={new Set(["link"])}
        statusMessage="Invalid connection"
      />,
    );
    expect(screen.getByTestId("flow").getAttribute("data-edges")).toBe(
      "owner pm-graph-edge--invalid",
    );
    expect(screen.getByRole("status").textContent).toBe("Invalid connection");
  });
});
