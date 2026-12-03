import { GraphCanvas, type Node, type Edge } from "@plugmatica/graph";
import { Button, Stack, Typography, Card } from "@plugmatica/ui-kit";
import * as React from "react";

/** GR-CORE-01: compare the same graph under the two semantic theme contracts. */
export function GraphThemeTokensDemo() {
  const [dark, setDark] = React.useState(false);
  const nodes: Node[] = [
    { id: "one", position: { x: 40, y: 60 }, data: { label: "Draft" } },
    { id: "two", position: { x: 280, y: 60 }, data: { label: "Ready" } },
  ];
  const edges: Edge[] = [
    { id: "one-two", source: "one", target: "two", selected: true },
  ];
  return (
    <Card data-theme={dark ? "dark" : "light"}>
      <Stack role="region" aria-label="Graph token preview" gap="md">
        <Stack direction="row" wrap>
          <Button type="button" onClick={() => setDark((value) => !value)}>
            Switch to {dark ? "light" : "dark"} theme
          </Button>
        </Stack>
        <Typography.Text as="p" size="sm" color="muted" role="status">
          Theme: {dark ? "dark" : "light"}. The canvas, edge and minimap use
          semantic colours.
        </Typography.Text>
        <Card variant="outline" contentInset="none">
          <Stack height={360} gap="none" shrink>
            <GraphCanvas
              ariaLabel="Graph theme demonstration"
              nodes={nodes}
              edges={edges}
              nodesDraggable={false}
              nodesConnectable={false}
            />
          </Stack>
        </Card>
      </Stack>
    </Card>
  );
}
