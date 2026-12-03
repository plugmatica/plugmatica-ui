/** Graph-only presentation decisions, separate from React Flow transport geometry. */
export function shouldShowGraphMiniMap(
  showMiniMap: boolean | undefined,
  nodes: readonly unknown[] | undefined,
  defaultNodes: readonly unknown[] | undefined,
): boolean {
  if (showMiniMap !== undefined) return showMiniMap;
  // When `nodes` is controlled, even an empty array wins over defaultNodes.
  return (nodes ?? defaultNodes)?.length ? true : false;
}

/** Decorate only invalid edges and preserve all consumer-owned edge fields. */
export function decorateGraphEdges<
  T extends { id: string; className?: string },
>(
  edges: T[] | undefined,
  invalidEdgeIds: ReadonlySet<string> | undefined,
): T[] | undefined {
  if (!edges || !invalidEdgeIds?.size) return edges;
  return edges.map((edge) => {
    if (!invalidEdgeIds.has(edge.id)) return edge;
    const classes = edge.className?.split(/\s+/).filter(Boolean) ?? [];
    if (classes.includes("pm-graph-edge--invalid")) return edge;
    return {
      ...edge,
      className: [...classes, "pm-graph-edge--invalid"].join(" "),
    };
  });
}

/** Invalid or non-finite coordinates must never leak into CSS transforms. */
export function graphEdgeOverlayTransform(x: number, y: number): string | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return `translate(-50%, -50%) translate(${x}px, ${y}px)`;
}

/** Zero is a meaningful branch label; no empty decorative Typography node. */
export function hasGraphEdgeLabel(value: unknown): boolean {
  return (
    value !== null && value !== undefined && value !== false && value !== ""
  );
}
