import {
  GraphCanvas,
  GraphNodeShell,
  type Node,
  type NodeProps,
  type NodeTypes,
} from "@plugmatica/graph";
import { Button, Stack, Typography, Card } from "@plugmatica/ui-kit";
import * as React from "react";

type ExampleNode = Node<
  { title: string; locked: boolean; onAdd: () => void },
  "example"
>;
function ExampleNodeView({ data, selected }: NodeProps<ExampleNode>) {
  return (
    <GraphNodeShell
      title={data.title}
      subtitle="Quick-add, selection and read-only ports"
      selected={selected}
      inputs={[{ id: "input", label: "Incoming" }]}
      outputs={[
        { id: "next", label: "Next" },
        { id: "empty", label: "" },
      ]}
      onOutputAction={() => data.onAdd()}
      outputActionLabel={(port) =>
        port.label ? `Add after ${port.label}` : "Add after unnamed port"
      }
      readOnly={data.locked}
    />
  );
}
const nodeTypes: NodeTypes = { example: ExampleNodeView };

/** the output icon is keyboard-named even for an unlabeled port. */
export function GraphNodePortActionsDemo() {
  const [locked, setLocked] = React.useState(false);
  const [added, setAdded] = React.useState(0);
  const nodes: ExampleNode[] = [
    {
      id: "entry",
      type: "example",
      position: { x: 50, y: 65 },
      data: {
        title: "Review",
        locked,
        onAdd: () => setAdded((count) => count + 1),
      },
    },
  ];
  return (
    <Stack
      role="region"
      aria-label="Graph node output actions example"
      gap="md"
    >
      <Stack direction="row" wrap>
        <Button type="button" onClick={() => setLocked((state) => !state)}>
          {locked ? "Unlock ports" : "Read-only ports"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {locked ? "Ports locked" : "Ports connectable"}; next steps added
        locally: {added}
      </Typography.Text>
      <Card variant="outline" contentInset="none">
        <Stack height={360} gap="none" shrink>
          <GraphCanvas
            ariaLabel="Graph quick-add actions"
            nodes={nodes}
            edges={[]}
            nodeTypes={nodeTypes}
            showMiniMap={false}
            nodesDraggable={false}
          />
        </Stack>
      </Card>
    </Stack>
  );
}
