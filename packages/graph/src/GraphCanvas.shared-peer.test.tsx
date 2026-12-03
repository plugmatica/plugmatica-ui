// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { TooltipProvider } from "@plugmatica/ui-kit";
import {
  ReactFlowProvider,
  useNodes,
  useReactFlow,
  type ReactFlowInstance,
} from "@xyflow/react";
import { afterEach, expect, test, vi } from "vitest";
import { GraphCanvas } from "./GraphCanvas";

// Real React Flow, GraphCanvas and UI Kit providers: no mocked peer exports.
// JSDOM supplies no layout. This proves shared context/state, not browser
// geometry, OIDC authentication or a remotely loaded federation share scope.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("GraphCanvas and its host share one real React Flow provider and node store", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  let hostFlow: ReactFlowInstance | undefined;
  function HostProbe() {
    const flow = useReactFlow();
    const nodes = useNodes();
    React.useEffect(() => {
      hostFlow = flow;
    }, [flow]);
    return (
      <output data-testid="host-node-ids">
        {nodes.map((node) => node.id).join(",")}
      </output>
    );
  }
  function CanvasProbe() {
    const nodes = useNodes();
    return (
      <output data-testid="canvas-node-ids">
        {nodes.map((node) => node.id).join(",")}
      </output>
    );
  }
  render(
    <TooltipProvider>
      <ReactFlowProvider>
        <HostProbe />
        <GraphCanvas
          ariaLabel="Shared graph"
          defaultNodes={[
            { id: "first", position: { x: 0, y: 0 }, data: { label: "First" } },
          ]}
          showControls={false}
          showMiniMap={false}
          showBackground={false}
          fitView={false}
        >
          <CanvasProbe />
        </GraphCanvas>
      </ReactFlowProvider>
    </TooltipProvider>,
  );
  await waitFor(() =>
    expect(screen.getByTestId("host-node-ids").textContent).toBe("first"),
  );
  expect(screen.getByTestId("canvas-node-ids").textContent).toBe("first");
  expect(
    screen.getByRole("application", { name: "Shared graph" }),
  ).toBeTruthy();
  await act(async () => {
    hostFlow!.setNodes([
      {
        id: "replacement",
        position: { x: 20, y: 20 },
        data: { label: "Replacement" },
      },
    ]);
  });
  await waitFor(() =>
    expect(screen.getByTestId("canvas-node-ids").textContent).toBe(
      "replacement",
    ),
  );
  expect(screen.getByTestId("host-node-ids").textContent).toBe("replacement");
});
