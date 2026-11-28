import { GraphCanvas, type Node, type Edge } from "@plugmatica/graph";
import { Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** minimap, viewport toolbar, empty state and invalid edge toggles. */
export function GraphCanvasControlsDemo() {
  const [hasNodes, setHasNodes] = React.useState(true);
  const [showMiniMap, setShowMiniMap] = React.useState(true);
  const [invalid, setInvalid] = React.useState(false);
  const nodes: Node[] = hasNodes ? [
    { id: "start", position: { x: 45, y: 65 }, data: { label: "Start" } },
    { id: "finish", position: { x: 265, y: 65 }, data: { label: "Finish" } },
  ] : [];
  const edges: Edge[] = hasNodes ? [{ id: "link", source: "start", target: "finish" }] : [];
  return (
    <section aria-label="Graph controls example">
      <div>
        <Button type="button" onClick={() => setHasNodes((value) => !value)}>{hasNodes ? "Show empty graph" : "Show nodes"}</Button>
        <Button type="button" onClick={() => setShowMiniMap((value) => !value)}>{showMiniMap ? "Hide minimap" : "Show minimap"}</Button>
        <Button type="button" onClick={() => setInvalid((value) => !value)}>{invalid ? "Clear edge error" : "Mark edge invalid"}</Button>
      </div>
      <p role="status">{hasNodes ? (invalid ? "One invalid connection" : "Two nodes connected") : "No nodes"}</p>
      <div className="pm-graph-workspace">
        <GraphCanvas
          ariaLabel="Interactive graph controls"
          nodes={nodes} edges={edges} invalidEdgeIds={invalid ? new Set(["link"]) : undefined}
          showMiniMap={showMiniMap} miniMapAriaLabel="Graph overview"
          emptyState={!hasNodes ? <p>No nodes. Use Show nodes to restore the graph.</p> : null}
          statusMessage={hasNodes ? "Graph has two nodes" : "Graph is empty"}
          nodesDraggable={false} nodesConnectable={false}
        />
      </div>
    </section>
  );
}
