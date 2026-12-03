import { Button, Icon, Toolbar, Tooltip } from "@plugmatica/ui-kit";
import {
  Background,
  BackgroundVariant,
  MiniMap,
  Panel,
  ReactFlow,
  useNodesInitialized,
  useReactFlow,
  type Edge,
  type Node,
  type ReactFlowProps,
} from "@xyflow/react";
import * as React from "react";
import {
  decorateGraphEdges,
  shouldShowGraphMiniMap,
} from "./graphPresentation";

export type GraphControlLabels = {
  toolbar?: string;
  zoomOut?: string;
  zoomIn?: string;
  fitView?: string;
};

const DEFAULT_FIT_VIEW_OPTIONS = { padding: 0.2, minZoom: 0.35, maxZoom: 1.25 };
const DEFAULT_SNAP_GRID: [number, number] = [10, 10];

export interface GraphCanvasProps<
  NodeType extends Node = Node,
  EdgeType extends Edge = Edge,
> extends ReactFlowProps<NodeType, EdgeType> {
  /** Accessible label for the interactive graph surface. */
  ariaLabel: string;
  /** Show the Plugmatica viewport controls. Defaults to true. */
  showControls?: boolean;
  /** Labels used by the UI Kit viewport controls. */
  controlLabels?: GraphControlLabels;
  /** Domain actions appended to the viewport control toolbar. */
  controlActions?: React.ReactNode;
  /** Show the minimap. Defaults to true once there are nodes. */
  showMiniMap?: boolean;
  /** Accessible minimap label supplied by the consuming domain. */
  miniMapAriaLabel?: string;
  /** Show the Plugmatica graph grid background. Defaults to true. */
  showBackground?: boolean;
  /** Additional content rendered inside the React Flow viewport. */
  children?: React.ReactNode;
  /** Additional class name on the graph host. */
  className?: string;
  /** Generic invalid edge identities decorated by the Plugmatica graph theme. */
  invalidEdgeIds?: ReadonlySet<string>;
  /** Overlay shown when the consuming domain has no graph content. */
  emptyState?: React.ReactNode;
  /** Keyboard handler attached to the graph host rather than React Flow internals. */
  onContainerKeyDownCapture?: React.KeyboardEventHandler<HTMLDivElement>;
  /** Polite accessibility announcement for graph operations. */
  statusMessage?: string | null;
  /** Optional ref for domain-level focus restoration around modal/editor flows. */
  containerRef?: React.Ref<HTMLDivElement>;
  /** Optional tab index for domains that need the graph host as a focus fallback. */
  containerTabIndex?: number;
}

function GraphViewportControls({
  labels,
  actions,
}: {
  labels?: GraphControlLabels;
  actions?: React.ReactNode;
}) {
  const flow = useReactFlow();
  const toolbarLabel = labels?.toolbar ?? "Graph viewport controls";
  const zoomOutLabel = labels?.zoomOut ?? "Zoom out";
  const zoomInLabel = labels?.zoomIn ?? "Zoom in";
  const fitViewLabel = labels?.fitView ?? "Fit view";

  return (
    <Panel position="bottom-left" className="pm-graph__viewport-controls">
      <Toolbar aria-label={toolbarLabel}>
        <Tooltip content={zoomOutLabel}>
          <Button
            variant="outlined"
            size="sm"
            density="compact"
            leading={<Icon name="ZoomOut" size={16} />}
            aria-label={zoomOutLabel}
            onClick={() => void flow.zoomOut({ duration: 150 })}
          />
        </Tooltip>
        <Tooltip content={zoomInLabel}>
          <Button
            variant="outlined"
            size="sm"
            density="compact"
            leading={<Icon name="ZoomIn" size={16} />}
            aria-label={zoomInLabel}
            onClick={() => void flow.zoomIn({ duration: 150 })}
          />
        </Tooltip>
        <Tooltip content={fitViewLabel}>
          <Button
            variant="outlined"
            size="sm"
            density="compact"
            leading={<Icon name="Scan" size={16} />}
            aria-label={fitViewLabel}
            onClick={() => void flow.fitView({ padding: 0.2, duration: 200 })}
          />
        </Tooltip>
        {actions}
      </Toolbar>
    </Panel>
  );
}

function GraphMiniMap({ ariaLabel }: { ariaLabel?: string }) {
  const nodesInitialized = useNodesInitialized();
  if (!nodesInitialized) return null;
  return (
    <MiniMap
      position="top-right"
      pannable
      zoomable
      ariaLabel={ariaLabel}
      nodeColor="var(--pm-color-primary, hsl(var(--pm-primary)))"
      nodeStrokeColor="var(--pm-color-surface, hsl(var(--pm-card)))"
      nodeStrokeWidth={2}
      nodeBorderRadius={4}
      bgColor="var(--pm-color-surface, hsl(var(--pm-card)))"
      maskColor="color-mix(in srgb, var(--pm-color-surface, hsl(var(--pm-card))) 72%, transparent)"
      maskStrokeColor="var(--pm-color-border-strong, hsl(var(--pm-border-hover)))"
      maskStrokeWidth={1}
    />
  );
}

/**
 * Domain-neutral Plugmatica graph surface backed by the host-shared React Flow runtime.
 * Domain packages retain ownership of node data, persistence and graph semantics.
 */
export function GraphCanvas<
  NodeType extends Node = Node,
  EdgeType extends Edge = Edge,
>({
  ariaLabel,
  showControls = true,
  controlLabels,
  controlActions,
  showMiniMap,
  miniMapAriaLabel,
  showBackground = true,
  children,
  className,
  nodes,
  edges,
  invalidEdgeIds,
  emptyState,
  onContainerKeyDownCapture,
  statusMessage,
  containerRef,
  containerTabIndex,
  ...props
}: GraphCanvasProps<NodeType, EdgeType>) {
  // Uncontrolled consumers pass defaultNodes rather than nodes. An explicit
  // empty controlled nodes array must take priority over defaultNodes.
  const minimap = shouldShowGraphMiniMap(
    showMiniMap,
    nodes,
    props.defaultNodes,
  );
  const decoratedEdges = React.useMemo(
    () => decorateGraphEdges(edges, invalidEdgeIds),
    [edges, invalidEdgeIds],
  );
  return (
    <div
      ref={containerRef}
      className={["pm-graph", className].filter(Boolean).join(" ")}
      role="application"
      aria-label={ariaLabel}
      tabIndex={containerTabIndex}
      onKeyDownCapture={onContainerKeyDownCapture}
    >
      <ReactFlow<NodeType, EdgeType>
        nodes={nodes}
        edges={decoratedEdges}
        fitView
        fitViewOptions={DEFAULT_FIT_VIEW_OPTIONS}
        minZoom={0.2}
        maxZoom={2}
        panOnScroll
        selectionOnDrag
        snapToGrid
        snapGrid={DEFAULT_SNAP_GRID}
        connectionRadius={24}
        {...props}
      >
        {showBackground ? (
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.25} />
        ) : null}
        {showControls ? (
          <GraphViewportControls
            labels={controlLabels}
            actions={controlActions}
          />
        ) : null}
        {minimap ? <GraphMiniMap ariaLabel={miniMapAriaLabel} /> : null}
        {children}
      </ReactFlow>
      {emptyState ? <div className="pm-graph__empty">{emptyState}</div> : null}
      <div
        className="pm-graph__sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusMessage ?? ""}
      </div>
    </div>
  );
}
