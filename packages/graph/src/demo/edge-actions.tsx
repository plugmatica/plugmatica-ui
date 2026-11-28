import {
  BaseEdge, GraphCanvas, GraphEdgeOverlay, getSmoothStepPath,
  type EdgeProps, type Edge, type Node,
} from "@plugmatica/graph";
import { Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** a real React Flow edge label portal with a consumer-owned action. */
function ActionEdge(props: EdgeProps<Edge>) {
  const [path, labelX, labelY] = getSmoothStepPath(props);
  const onInspect = props.data?.onInspect as (() => void) | undefined;
  return (
    <>
      <BaseEdge path={path} markerEnd={props.markerEnd} />
      <GraphEdgeOverlay x={labelX} y={labelY} label={0} ariaLabel="Connection actions">
        <Button type="button" size="sm" onClick={onInspect} disabled={!onInspect}>Inspect</Button>
      </GraphEdgeOverlay>
    </>
  );
}
const edgeTypes = { actionable: ActionEdge };

export function GraphEdgeActionsDemo() {
  const [count, setCount] = React.useState(0);
  const nodes: Node[] = [
    { id: "source", position: { x: 30, y: 80 }, data: { label: "Source" } },
    { id: "target", position: { x: 290, y: 80 }, data: { label: "Target" } },
  ];
  const edges: Edge[] = [{
    id: "source-target", source: "source", target: "target", type: "actionable",
    data: { onInspect: () => setCount((current) => current + 1) },
  }];
  return (
    <section aria-label="Edge action example">
      <p role="status">Connection inspections: {count}</p>
      <div className="pm-graph-workspace">
        <GraphCanvas ariaLabel="Graph edge actions" nodes={nodes} edges={edges} edgeTypes={edgeTypes} nodesDraggable={false} nodesConnectable={false} />
      </div>
    </section>
  );
}
