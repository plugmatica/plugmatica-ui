import * as React from "react";

import {
  ResolvedExtensionRegion,
  resolveExtensionRegionContent,
} from "../../../extensions";
import type { SemanticExtensionScope } from "../../../extensions/useSemanticExtension";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";

// Card and Panel publish the same 3x3 topology, but retain their own CSS,
// owner content and empty-grid/error presentation contracts.
const spatialRows = {
  top: ["top.left", "top.center", "top.right"],
  middle: ["middle.left", "middle.center", "middle.right"],
  bottom: ["bottom.left", "bottom.center", "bottom.right"],
} as const;

type SpatialPoint = (typeof spatialRows)[keyof typeof spatialRows][number];
type SpatialSurface = "card" | "panel";
type SpatialContent = Record<SpatialPoint, React.ReactNode>;

export function resolveSpatialContent(
  scope: SemanticExtensionScope,
  payload: unknown,
  ownerContent: Partial<Record<SpatialPoint, React.ReactNode>>,
): SpatialContent {
  const content = {} as SpatialContent;
  for (const points of Object.values(spatialRows)) {
    for (const point of points) {
      content[point] = resolveExtensionRegionContent(
        scope,
        point,
        payload,
        ownerContent[point],
      );
    }
  }
  return content;
}

export function hasSpatialContent(content: SpatialContent): boolean {
  return Object.values(content).some((value) => hasRenderableNode(value));
}

type SpatialExtensionGridProps = {
  surface: SpatialSurface;
  scope: SemanticExtensionScope;
  content: SpatialContent;
  middleCenterClassName: string;
  afterTop?: React.ReactNode;
};

/** Shared, private nine-point extension resolution and row materialization. */
export function SpatialExtensionGrid({
  surface,
  scope,
  content,
  middleCenterClassName,
  afterTop,
}: SpatialExtensionGridProps) {
  const renderRow = (row: keyof typeof spatialRows) => {
    const points = spatialRows[row];
    if (!points.some((point) => hasRenderableNode(content[point]))) return null;
    return (
      <div
        className={`pm-${surface}-spatial-row pm-${surface}-spatial-row-${row}`}
      >
        {points.map((point) => {
          const modifier =
            point === "top.center"
              ? surface === "card"
                ? "pm-card-zone-copy"
                : "pm-panel-zone-title"
              : point === "top.right"
                ? `pm-${surface}-zone-actions`
                : point === "middle.center"
                  ? middleCenterClassName
                  : point === "bottom.center"
                    ? surface === "card"
                      ? "pm-card-zone-footer"
                      : "pm-panel-footer"
                    : undefined;
          return (
            <ResolvedExtensionRegion
              key={point}
              scope={scope}
              point={point}
              className={cn(`pm-${surface}-zone`, modifier)}
              content={content[point]}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className={`pm-${surface}-spatial-grid`}>
      {renderRow("top")}
      {afterTop}
      {renderRow("middle")}
      {renderRow("bottom")}
    </div>
  );
}
