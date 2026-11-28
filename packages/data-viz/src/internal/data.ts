import type {
  ChartDimension,
  ChartRow,
  ChartSeries,
  ComboChartSeries,
} from "../types";
import { chartTimeValue } from "./time";

function rawValue(row: ChartRow, field: string): unknown {
  return (row as unknown as Record<string, unknown>)[field];
}

function finiteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function hasPlottableX<T extends ChartRow>(
  row: T,
  x: ChartDimension<T>,
): boolean {
  const value = rawValue(row, x.field);
  if (x.scale === "number") return finiteNumber(value);
  if (x.scale === "time") return chartTimeValue(value) !== null;
  return value !== null && value !== undefined;
}

export function hasPlottableCartesianData<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
  series: readonly ChartSeries<T>[],
): boolean {
  if (data.length === 0 || series.length === 0) return false;
  return data.some(
    (row) =>
      hasPlottableX(row, x) &&
      series.some((candidate) => finiteNumber(rawValue(row, candidate.field))),
  );
}

export function hasPlottableComboData<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
  series: readonly ComboChartSeries<T>[],
): boolean {
  return hasPlottableCartesianData(data, x, series);
}

export function hasPlottableCompositionData<T extends ChartRow>(
  data: readonly T[],
  valueField: string,
): boolean {
  // Pie/donut geometry has no meaningful composition when every usable value is
  // zero or negative. Treat that as the standard empty state rather than a
  // blank/degenerate renderer output.
  return data.some((row) => {
    const value = rawValue(row, valueField);
    return finiteNumber(value) && value > 0;
  });
}

/**
 * A composition has one slice per category. Ignoring non-positive/non-finite
 * observations and aggregating repeated names keeps ECharts, its tooltips and
 * the external accessible legend on the same denominator and category list.
 * The first non-empty semantic tone for a category wins consistently.
 */
export interface CompositionSlice {
  name: string;
  value: number;
  tone?: string;
}

export function compositionSlices<T extends ChartRow>(
  data: readonly T[],
  categoryField: string,
  valueField: string,
  toneField?: string,
): CompositionSlice[] {
  const slices: CompositionSlice[] = [];
  const positions = new Map<string, number>();
  for (const row of data) {
    const value = rawValue(row, valueField);
    if (!finiteNumber(value) || value <= 0) continue;
    const name = String(rawValue(row, categoryField) ?? "");
    const rawTone = toneField ? rawValue(row, toneField) : undefined;
    const tone = typeof rawTone === "string" && rawTone.length > 0
      ? rawTone
      : undefined;
    const previous = positions.get(name);
    if (previous !== undefined) {
      const slice = slices[previous]!;
      slice.value += value;
      if (!slice.tone && tone) slice.tone = tone;
    } else {
      positions.set(name, slices.length);
      slices.push({ name, value, ...(tone ? { tone } : {}) });
    }
  }
  return slices;
}
