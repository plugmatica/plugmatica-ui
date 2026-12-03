import { Typography } from "@plugmatica/ui-kit";
import { EdgeLabelRenderer } from "@xyflow/react";
import type * as React from "react";
import {
  graphEdgeOverlayTransform,
  hasGraphEdgeLabel,
} from "./graphPresentation";

export type GraphEdgeOverlayProps = {
  /** Graph-space coordinates, normally returned by a React Flow path helper. */
  x: number;
  y: number;
  /** Optional compact branch/connection label. */
  label?: React.ReactNode;
  /** Consumer-owned UI Kit actions. */
  children?: React.ReactNode;
  /** Accessible name for a group of interactive edge actions. */
  ariaLabel?: string;
};

/** Positions edge labels/actions and isolates them from canvas dragging/panning. */
export function GraphEdgeOverlay({
  x,
  y,
  label,
  children,
  ariaLabel,
}: GraphEdgeOverlayProps) {
  const transform = graphEdgeOverlayTransform(x, y);
  // React Flow may briefly supply incomplete coordinates during geometry updates.
  if (!transform) return null;
  return (
    <EdgeLabelRenderer>
      <div
        className="pm-graph-edge-overlay nodrag nopan"
        style={{ transform }}
        role={ariaLabel ? "group" : undefined}
        aria-label={ariaLabel}
      >
        {hasGraphEdgeLabel(label) ? (
          <Typography.Text className="pm-graph-edge-overlay__branch">
            {label}
          </Typography.Text>
        ) : null}
        {children}
      </div>
    </EdgeLabelRenderer>
  );
}
