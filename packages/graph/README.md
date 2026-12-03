# @plugmatica/graph

## Standalone React setup

A standalone application supplies the declared React, React DOM, UI Kit and
React Flow peers, plus UI Kit's i18n/React Hook Form peers. It does not install
Core SDK, Plugin SDK, the plugin compiler or Module Federation. Import global
styles once, in this order:

```ts
import "@plugmatica/ui-kit/styles.css";
import "@xyflow/react/dist/style.css";
import "@plugmatica/graph/styles.css";
```

Mount `TooltipProvider` above `GraphCanvas` as shown below and give the canvas a
nonzero-height container. The application owns nodes, edges, change handlers and
interaction permissions. A read-only view is configured with the inherited
React Flow interaction flags; there is no new Graph `readOnly` API. The native Graph suite and registry-consumer checks cover supported contracts;
physical pointer dragging and viewport rendering require live visual review.

Reusable graph and node-canvas primitives for ordinary React applications and Plugmatica plugins. The package is intentionally domain-neutral: workflows, organisation charts, form flows and other graph-based plugins can share one interaction and visual foundation.

## Runtime model

`@xyflow/react` is a peer dependency supplied by the consuming application; in Plugmatica it is host-shared. Plugins may consume `@plugmatica/graph` for Plugmatica defaults and styling, or consume the supported React Flow peer directly for advanced use cases.

The graph package does not own workflow semantics, organisation semantics, persistence contracts or plugin business rules.

## Installation and compatibility

```bash
pnpm add @plugmatica/graph@beta @plugmatica/ui-kit@beta @plugmatica/i18n@beta @xyflow/react@^12.11.6 react@^19 react-dom@^19 react-hook-form@^7.71.1
```

Use the consuming application's compatible `@plugmatica/ui-kit ^0.1.0`, React 19
and React DOM 19 peers. Within Plugmatica, plugins are host-loaded Module
Federation remotes; ordinary standalone applications do not use that host setup. Keep React Flow shared with the host rather than bundling another
copy. The host loads React Flow's base CSS and `@plugmatica/graph/styles.css`
once alongside UI Kit styles.

### React Flow is part of the beta API

`GraphCanvasProps<NodeType, EdgeType>` intentionally extends
`ReactFlowProps<NodeType, EdgeType>` for this beta. Options such as `nodeTypes`,
`edgeTypes`, change/connect handlers, viewport limits and interaction flags
remain React Flow contracts. Unconsumed props are forwarded to React Flow and
can override the canvas defaults. Plugmatica adds accessible labels, controls,
status/empty-state presentation and invalid-edge decoration; it does not
introduce a separate graph-state or persistence model.

Use the supported React Flow peer range above. Narrowing this inherited prop
surface would be a separate public API change, not an incidental beta cleanup.

## Basic usage

```tsx
import {
  GraphCanvas,
  GraphNodeShell,
  type GraphNodePort,
} from "@plugmatica/graph";
```

The Runtime Shell provides the shared React Flow runtime and base stylesheet. Plugin authors should not bundle a private React Flow copy into a federated remote. Plugmatica keeps React Flow's default visible attribution; hiding it is not part of the OSS platform contract.

`GraphNodeShell` also exposes a domain-neutral `actions` slot for consumer-owned UI Kit actions. The graph package wraps this slot with React Flow's drag/pan isolation classes so plugin code does not need to depend on React Flow CSS conventions. Node titles use semantic UI Kit typography; subtitles wrap in comfortable density and truncate in compact density. The accent follows the full node shell, and the header occupies the available height without changing the existing minimum space for multiple output ports. Ports and quick-add controls retain their hover/focus/selection behaviour.

## License

Plugmatica Graph is MIT licensed. React Flow is also MIT licensed; see `THIRD_PARTY_NOTICES.md`.

## Layout policy

The base package deliberately does not depend on Dagre, ELK, or another automatic-layout engine. React Flow owns interaction and viewport rendering; graph topology and layout strategy remain consumer concerns. A shared layout dependency should only be introduced once multiple Plugmatica graph consumers have a concrete, compatible layout requirement that justifies the additional runtime/dependency surface.

## UI Kit boundary

`@plugmatica/graph` uses `@plugmatica/ui-kit` for ordinary application chrome wherever the UI Kit already owns the primitive: buttons, toolbars, tooltips, badges, typography, resizable panels and compact-screen sheets. The graph package only owns graph-specific geometry and interaction styling such as React Flow handles, edges, node accent framing, viewport placement and minimap integration.

### Tooltip provider prerequisite

`GraphCanvas` uses UI Kit `Tooltip` for its viewport controls. As with other
UI Kit tooltip consumers, the host application/layout must mount a single
`TooltipProvider` above the graph. `GraphCanvas` intentionally does **not**
create an additional provider per control or per canvas. The Plugmatica runtime provides it at the application level; standalone hosts
and isolated component tests need to provide it themselves.

```tsx
import { Card, Stack, TooltipProvider } from "@plugmatica/ui-kit";
import { GraphCanvas } from "@plugmatica/graph";

export function Diagram() {
  return (
    <TooltipProvider>
      <Card variant="outline" contentInset="none">
        <Stack height={360} gap="none" shrink>
          <GraphCanvas ariaLabel="Workflow diagram" nodes={[]} edges={[]} />
        </Stack>
      </Card>
    </TooltipProvider>
  );
}
```

GraphCanvas owns the empty-state positioning context, so a bounded Stack needs no private graph classes. GraphWorkspace enters compact mode when either its available width or the viewport is below `compactBreakpoint` (960px by default). Container resizing is observed; a hidden/unmeasured workspace falls back to the viewport until measured. Initial dimensions are resolved before paint, and subsequent resize-driven layout updates are coalesced into animation frames.

Compact `GraphWorkspace` sheets are modal. Dismiss an open sheet using its
Close button (or Escape) before interacting with toolbar buttons behind it;
the background toolbar is correctly inaccessible while a sheet is open.

## Edge actions and canvas notices

`GraphEdgeOverlay` owns React Flow's label portal, graph-space positioning and
no-drag/no-pan isolation. Pass the `x`/`y` returned by the edge path helper,
optional `label`, and UI Kit actions as children. `ariaLabel` names the action
group; omit it for a label-only edge. Consumers retain all action identities,
permissions, selection rules and callbacks.

```tsx
<GraphEdgeOverlay x={labelX} y={labelY} label="Approved" ariaLabel="Connection actions">
  <Button extension="diagram.edge.inspect" instanceKey={edgeId} onClick={inspect}>Inspect</Button>
</GraphEdgeOverlay>
```

`GraphWorkspace canvasNotice={...}` positions an optional non-interactive status
notice above the canvas in both compact and desktop layouts. The canvas remains
mounted when the notice changes. Notices must not contain actions: their layer
intentionally does not intercept graph pointer gestures. Ordinary typography,
buttons, callouts and pane content remain UI Kit components.

## Source examples

The [graph canvas guide](https://plugmatica.com/plugmatica/plugin-development/frontend/how-to/graph-canvases)
explains host integration and the repository's copyable source examples:
`src/demo/theme-tokens.tsx`, `canvas-controls.tsx`, `edge-actions.tsx`,
`node-port-actions.tsx` and `workspace-sheets.tsx`. They cover semantic theme
tokens, viewport controls, edge actions, node-port quick-add and compact sheets. Use the compact preview toggle inside the workspace example to test sheet behaviour without resizing the whole browser. A desktop rail preview needs at least the configured breakpoint width.

These modules are source examples, not published package exports. They are
rendered in the generated Storybook catalogue with the shared styles and
providers.

## Maintainer tests

From the owning workspace, after its normal installation and dependency build:

```bash
pnpm --filter @plugmatica/graph typecheck
pnpm --filter @plugmatica/graph test
pnpm --filter @plugmatica/graph build
```

The native suite includes a real shared React Flow provider/store test; do not
replace it with mocked peer exports. Vitest deduplication is limited to Graph's
own React, React DOM, React Flow and UI Kit peers. UI Kit resolves its i18n peer,
and React Flow resolves Zustand, from their respective installed dependency
closures. Neither transitive dependency must be hoisted to Graph's root or added
to Graph solely to satisfy its test resolver. Registry-consumer verification is a
separate package-boundary check, not a source alias to these tests.
