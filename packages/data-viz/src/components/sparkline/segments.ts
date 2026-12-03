/** Normalized observations in their original order. Null Y means missing, not zero. */
export type SparkPoint = { x: number; y: number | null };

/** Split at missing readings, or bridge only between observed finite points. */
export function sparklineSegments(
  points: readonly SparkPoint[],
  connectMissing = false,
): SparkPoint[][] {
  const result: SparkPoint[][] = [];
  let current: SparkPoint[] = [];
  for (const point of points) {
    if (point.y === null) {
      if (!connectMissing && current.length) {
        result.push(current);
        current = [];
      }
      continue;
    }
    current.push(point);
  }
  if (current.length) result.push(current);
  return result;
}
