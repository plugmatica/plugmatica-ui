/**
 * One default plot height across cartesian, combo and composition charts.
 * Explicit `height` props remain supported for detailed analyses.
 */
export const DEFAULT_CHART_HEIGHT = 224;

export function normalizedChartHeight(
  value: number | undefined,
  fallback: number,
): number {
  if (value == null || !Number.isFinite(value)) return fallback;
  return Math.max(120, Math.min(1600, Math.round(value)));
}

export function normalizedSparklineHeight(
  value: number | undefined,
  size: "sm" | "md" = "md",
): number {
  const compact = size === "sm";
  if (value == null || !Number.isFinite(value)) return compact ? 20 : 32;
  return Math.max(compact ? 16 : 24, Math.min(160, Math.round(value)));
}
