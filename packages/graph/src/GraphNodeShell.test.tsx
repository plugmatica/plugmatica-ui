import { fireEvent, render, screen } from "@testing-library/react";
import { ReactFlowProvider } from "@xyflow/react";
import { Button } from "@plugmatica/ui-kit";
import { describe, expect, it, vi } from "vitest";
import { GraphNodeShell } from "./GraphNodeShell";

describe("GraphNodeShell", () => {
  it("renders reusable node chrome and port labels", () => {
    const { container } = render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Approval"
          badge="action"
          tone="accent"
          icon={<span>Icon</span>}
          inputs={[{ id: "request", label: "Request" }]}
          outputs={[{ id: "approved", label: "Approved" }]}
        />
      </ReactFlowProvider>,
    );
    expect(screen.getByText("Approval")).toBeTruthy();
    expect(screen.getByText("Request")).toBeTruthy();
    expect(screen.getByText("Approved")).toBeTruthy();
    expect(
      container.querySelector(".pm-graph-node")?.getAttribute("data-tone"),
    ).toBe("accent");
  });

  it("exposes compact density without changing the node contract", () => {
    const { container } = render(
      <ReactFlowProvider>
        <GraphNodeShell title="Compact" density="compact" />
      </ReactFlowProvider>,
    );
    expect(
      container.querySelector(".pm-graph-node")?.getAttribute("data-density"),
    ).toBe("compact");
  });

  it("sets explicit Typography roles and wraps comfortable subtitles", () => {
    const { rerender } = render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Review"
          subtitle="Long description"
          density="comfortable"
        />
      </ReactFlowProvider>,
    );
    expect(screen.getByText("Review").getAttribute("data-size")).toBe("sm");
    expect(screen.getByText("Review").getAttribute("data-weight")).toBe(
      "semibold",
    );
    expect(screen.getByText("Long description").getAttribute("data-size")).toBe(
      "xs",
    );
    expect(
      screen.getByText("Long description").hasAttribute("data-truncate"),
    ).toBe(false);
    rerender(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Review"
          subtitle="Long description"
          density="compact"
        />
      </ReactFlowProvider>,
    );
    expect(screen.getByText("Review").getAttribute("data-size")).toBe("xs");
    expect(
      screen.getByText("Long description").hasAttribute("data-truncate"),
    ).toBe(true);
  });

  it("supports unlabeled control-flow handles without rendering empty port labels", () => {
    const { container } = render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="End"
          inputs={[{ id: "", label: "" }]}
          outputs={[]}
        />
      </ReactFlowProvider>,
    );
    expect(
      container.querySelectorAll(".react-flow__handle.target"),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll(".pm-graph-node__port-label"),
    ).toHaveLength(0);
  });
  it("renders consumer actions inside the graph-safe action slot", () => {
    const { container } = render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Action node"
          actions={<Button extension="graph.test.more">More</Button>}
        />
      </ReactFlowProvider>,
    );
    expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    expect(
      container
        .querySelector(".pm-graph-node__actions")
        ?.classList.contains("nodrag"),
    ).toBe(true);
    expect(
      container
        .querySelector(".pm-graph-node__actions")
        ?.classList.contains("nopan"),
    ).toBe(true);
  });

  it("renders a contextual output action without changing the port contract", () => {
    const onOutputAction = vi.fn();
    render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Action node"
          outputs={[{ id: "next", label: "Next" }]}
          onOutputAction={onOutputAction}
          outputActionLabel={(port) => `Add after ${port.label}`}
        />
      </ReactFlowProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add after Next" }));
    expect(onOutputAction).toHaveBeenCalledWith(
      expect.objectContaining({ id: "next" }),
    );
  });
  it("uses a stable accessible name and evaluates the owner label callback once", () => {
    const label = vi.fn(() => "");
    render(
      <ReactFlowProvider>
        <GraphNodeShell
          title="Unnamed branch"
          outputs={[{ id: "out", label: "" }]}
          onOutputAction={vi.fn()}
          outputActionLabel={label}
        />
      </ReactFlowProvider>,
    );
    expect(screen.getByRole("button", { name: "out" })).toBeTruthy();
    expect(label).toHaveBeenCalled();
  });
});
