import { GraphCanvas, type Node, type Edge } from "@plugmatica/graph";
import {
  Button,
  Stack,
  Typography,
  Card,
  EmptyState,
} from "@plugmatica/ui-kit";
import * as React from "react";

/** minimap, viewport toolbar, empty state and invalid edge toggles. */
export function GraphCanvasControlsDemo() {
  const [hasNodes, setHasNodes] = React.useState(true);
  const [showMiniMap, setShowMiniMap] = React.useState(true);
  const [invalid, setInvalid] = React.useState(false);
  const nodes: Node[] = hasNodes
    ? [
        { id: "start", position: { x: 45, y: 65 }, data: { label: "Start" } },
        {
          id: "finish",
          position: { x: 265, y: 65 },
          data: { label: "Finish" },
        },
      ]
    : [];
  const edges: Edge[] = hasNodes
    ? [{ id: "link", source: "start", target: "finish" }]
    : [];
  return (
    <Stack role="region" aria-label="Graph controls example" gap="md">
      <Stack direction="row" align="center" gap="sm" wrap>
        <Button type="button" onClick={() => setHasNodes((value) => !value)}>
          {hasNodes ? "Show empty graph" : "Show nodes"}
        </Button>
        <Button type="button" onClick={() => setShowMiniMap((value) => !value)}>
          {showMiniMap ? "Hide minimap" : "Show minimap"}
        </Button>
        <Button type="button" onClick={() => setInvalid((value) => !value)}>
          {invalid ? "Clear edge error" : "Mark edge invalid"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {hasNodes
          ? invalid
            ? "One invalid connection"
            : "Two nodes connected"
          : "No nodes"}
      </Typography.Text>
      <Card variant="outline" contentInset="none">
        <Stack height={360} gap="none" shrink>
          <GraphCanvas
            ariaLabel="Interactive graph controls"
            nodes={nodes}
            edges={edges}
            invalidEdgeIds={invalid ? new Set(["link"]) : undefined}
            showMiniMap={showMiniMap}
            miniMapAriaLabel="Graph overview"
            emptyState={
              !hasNodes ? (
                <EmptyState
                  size="sm"
                  title="No nodes"
                  description="Use Show nodes to restore the graph."
                />
              ) : null
            }
            statusMessage={hasNodes ? "Graph has two nodes" : "Graph is empty"}
            nodesDraggable={false}
            nodesConnectable={false}
          />
        </Stack>
      </Card>
    </Stack>
  );
}
