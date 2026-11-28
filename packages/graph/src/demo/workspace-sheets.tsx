import { GraphCanvas, GraphWorkspace, type Node } from "@plugmatica/graph";
import { Button } from "@plugmatica/ui-kit";
import * as React from "react";

/** desktop rail state remains independent of compact sheet dismissal. */
export function GraphWorkspaceSheetsDemo() {
  const [paletteOpen, setPaletteOpen] = React.useState(true);
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [selected, setSelected] = React.useState("approval");
  const nodes: Node[] = [{ id: "approval", position: { x: 75, y: 90 }, data: { label: "Approve" } }];
  return (
    <section aria-label="Graph responsive workspace example">
      <div>
        <Button type="button" onClick={() => setPaletteOpen((open) => !open)}>Toggle desktop palette</Button>
        <Button type="button" onClick={() => setInspectorOpen((open) => !open)}>Toggle desktop inspector</Button>
      </div>
      <p role="status">Desktop rails: {paletteOpen ? "palette shown" : "palette collapsed"}, {inspectorOpen ? "inspector shown" : "inspector collapsed"}; selected {selected}</p>
      <GraphWorkspace
        ariaLabel="Responsive authoring workspace"
        paletteLabel="Tool palette" inspectorLabel="Node inspector" closeLabel="Close sheet"
        paletteCollapsible inspectorCollapsible paletteOpen={paletteOpen} inspectorOpen={inspectorOpen}
        onPaletteOpenChange={setPaletteOpen} onInspectorOpenChange={setInspectorOpen}
        showCollapsedRailControls={false}
        palette={<Button type="button" onClick={() => setSelected("new-step")}>Choose new step</Button>}
        inspector={<p>Current choice: {selected}</p>}
        canvasNotice="Choose a tool or inspect the node"
        canvas={<GraphCanvas ariaLabel="Workspace preview canvas" nodes={nodes} edges={[]} showMiniMap={false} nodesDraggable={false} nodesConnectable={false} />}
      />
    </section>
  );
}
