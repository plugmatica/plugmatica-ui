import { GraphCanvas, GraphWorkspace, type Node } from "@plugmatica/graph";
import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

/** desktop rail state remains independent of compact sheet dismissal. */
export function GraphWorkspaceSheetsDemo() {
  const [paletteOpen, setPaletteOpen] = React.useState(true);
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [selected, setSelected] = React.useState("approval");
  const [compactPreview, setCompactPreview] = React.useState(false);
  const nodes: Node[] = [
    { id: "approval", position: { x: 75, y: 90 }, data: { label: "Approve" } },
  ];
  return (
    <Stack
      role="region"
      aria-label="Graph responsive workspace example"
      gap="md"
    >
      <Stack direction="row" align="center" gap="sm" wrap>
        <Button type="button" onClick={() => setPaletteOpen((open) => !open)}>
          Toggle desktop palette
        </Button>
        <Button type="button" onClick={() => setInspectorOpen((open) => !open)}>
          Toggle desktop inspector
        </Button>
        <Button
          type="button"
          variant="outlined"
          aria-pressed={compactPreview}
          onClick={() => setCompactPreview((value) => !value)}
        >
          {compactPreview ? "Use available width" : "Preview compact workspace"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Desktop rails: {paletteOpen ? "palette shown" : "palette collapsed"},{" "}
        {inspectorOpen ? "inspector shown" : "inspector collapsed"}; selected{" "}
        {selected}
      </Typography.Text>
      <Stack width={compactPreview ? 640 : "100%"} shrink gap="none">
        <GraphWorkspace
          ariaLabel="Responsive authoring workspace"
          paletteLabel="Tool palette"
          inspectorLabel="Node inspector"
          closeLabel="Close sheet"
          paletteCollapsible
          inspectorCollapsible
          paletteOpen={paletteOpen}
          inspectorOpen={inspectorOpen}
          onPaletteOpenChange={setPaletteOpen}
          onInspectorOpenChange={setInspectorOpen}
          showCollapsedRailControls={false}
          palette={
            <Button
              type="button"
              multiline
              fullWidth
              onClick={() => setSelected("new-step")}
            >
              Choose new step
            </Button>
          }
          inspector={
            <Typography.Text as="p" size="sm">
              Current choice: {selected}
            </Typography.Text>
          }
          canvasNotice="Choose a tool or inspect the node"
          canvas={
            <GraphCanvas
              ariaLabel="Workspace preview canvas"
              nodes={nodes}
              edges={[]}
              showMiniMap={false}
              nodesDraggable={false}
              nodesConnectable={false}
            />
          }
        />
      </Stack>
    </Stack>
  );
}
