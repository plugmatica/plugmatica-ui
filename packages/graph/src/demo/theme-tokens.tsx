import { GraphCanvas, type Node, type Edge } from "@plugmatica/graph";
import { Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** GR-CORE-01: compare the same graph under the two semantic theme contracts. */
export function GraphThemeTokensDemo() {
  const [dark, setDark] = React.useState(false);
  const nodes: Node[] = [
    { id: "one", position: { x: 40, y: 60 }, data: { label: "Draft" } },
    { id: "two", position: { x: 280, y: 60 }, data: { label: "Ready" } },
  ];
  const edges: Edge[] = [{ id: "one-two", source: "one", target: "two", selected: true }];
  return (
    <section data-theme={dark ? "dark" : "light"} aria-label="Graph token preview">
      <Button type="button" onClick={() => setDark((value) => !value)}>
        Switch to {dark ? "light" : "dark"} theme
      </Button>
      <p role="status">Theme: {dark ? "dark" : "light"}. The canvas, edge and minimap use semantic colours.</p>
      <div className="pm-graph-workspace">
        <GraphCanvas ariaLabel="Graph theme demonstration" nodes={nodes} edges={edges} nodesDraggable={false} nodesConnectable={false} />
      </div>
    </section>
  );
}
