import * as React from "react";
import "../../internal/styles";
import { cn } from "@plugmatica/ui-kit";
import type {
  CompiledExtensionCarrier,
  SemanticExtensionProps,
} from "@plugmatica/ui-kit/semantic";
import type {
  ChartRow,
  DataVizTone,
  FieldOf,
  NumericFieldOf,
} from "../../types";
import { normalizedSparklineHeight } from "../../internal/layout";
import { chartTimeValue } from "../../internal/time";
import { sparklineSegments, type SparkPoint } from "./segments";
import { DataVizSemanticFrame } from "../../internal/SemanticFrame";
import { useDataVizSemanticSurface } from "../../internal/semantic";

/** Compact sparkline rendering style. */
export type SparklineVariant = "line" | "area";
/** Visual density of the trend indicator. */
export type SparklineSize = "sm" | "md";

/** Public props for a compact axis-free trend visualization. */
export interface SparklineProps<T extends ChartRow>
  extends SemanticExtensionProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Ordered source observations rendered by the sparkline. */
  data: readonly T[];
  /** Accessible name for the trend visual. */
  label: string;
  /** Optional accessible context appended to the label. */
  description?: string;
  /** Ordered source field. Numeric/date-like values receive proportional spacing. */
  xField: FieldOf<T>;
  /** Numeric source field plotted vertically. */
  yField: NumericFieldOf<T>;
  /** Draw a line only or a restrained filled area beneath it. */
  variant?: SparklineVariant;
  /** Bridge missing Y observations without substituting values. Defaults to false. */
  connectMissing?: boolean;
  /** Compact 20px or standard 32px default height, with matching marker weight. */
  size?: SparklineSize;
  /** Semantic meaning only; arbitrary presentation colours are intentionally unsupported. */
  tone?: DataVizTone;
  /** Optional meaningful baseline/target drawn behind the series. */
  baseline?: number;
  /** Highlight the most recent finite observation. Defaults to true. */
  showEndPoint?: boolean;
  /** Sparkline height in CSS pixels; unsafe extremes are normalized by the component. */
  height?: number;
}

const VIEW_WIDTH = 120;
const VIEW_HEIGHT = 40;
const PAD_X = 3;
const PAD_Y = 4;

function rawValue(row: ChartRow, field: string): unknown {
  return (row as unknown as Record<string, unknown>)[field];
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function orderedXValue(value: unknown): number | null {
  return chartTimeValue(value);
}

function pointsFor<T extends ChartRow>(
  data: readonly T[],
  xField: FieldOf<T>,
  yField: NumericFieldOf<T>,
  baseline: number | undefined,
): { points: SparkPoint[]; baselineY?: number } {
  const xValues = data.map((row) => orderedXValue(rawValue(row, xField)));
  const proportionalX =
    xValues.length > 1 &&
    xValues.every((value): value is number => value !== null) &&
    new Set(xValues).size > 1;
  // Avoid spreading unbounded input arrays into function arguments. A sparkline
  // can be fed an arbitrarily large operational series without RangeError.
  let xMin = 0;
  let xMax = data.length - 1;
  if (proportionalX) {
    xMin = Infinity;
    xMax = -Infinity;
    for (const value of xValues) {
      const position = value as number;
      if (position < xMin) xMin = position;
      if (position > xMax) xMax = position;
    }
  }

  const yValues = data.map((row) => finiteNumber(rawValue(row, yField)));
  const finiteY = yValues.filter((value): value is number => value !== null);
  if (Number.isFinite(baseline)) finiteY.push(baseline!);
  if (finiteY.length === 0) {
    return {
      points: data.map((_, index) => ({
        x:
          data.length <= 1
            ? VIEW_WIDTH / 2
            : PAD_X + (index / (data.length - 1)) * (VIEW_WIDTH - PAD_X * 2),
        y: null,
      })),
    };
  }

  let yMin = Infinity;
  let yMax = -Infinity;
  for (const value of finiteY) {
    if (value < yMin) yMin = value;
    if (value > yMax) yMax = value;
  }
  if (yMin === yMax) {
    const padding = Math.max(1, Math.abs(yMin) * 0.05);
    yMin -= padding;
    yMax += padding;
  }

  const mapX = (index: number) => {
    if (data.length <= 1) return VIEW_WIDTH / 2;
    const value = proportionalX ? (xValues[index] as number) : index;
    const ratio = xMax === xMin ? 0.5 : (value - xMin) / (xMax - xMin);
    return PAD_X + ratio * (VIEW_WIDTH - PAD_X * 2);
  };
  const mapY = (value: number) =>
    PAD_Y + (1 - (value - yMin) / (yMax - yMin)) * (VIEW_HEIGHT - PAD_Y * 2);

  return {
    points: yValues.map((value, index) => ({
      x: mapX(index),
      y: value === null ? null : mapY(value),
    })),
    ...(Number.isFinite(baseline) ? { baselineY: mapY(baseline!) } : {}),
  };
}

function linePath(segment: SparkPoint[]): string {
  return segment
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

/**
 * Renders a compact trend without mounting the full chart engine.
 *
 * @param forwardedProps - Sparkline data, fields, semantic styling, and accessible context.
 * @returns The semantic Sparkline chart surface.
 */
export function Sparkline<T extends ChartRow>(
  forwardedProps: SparklineProps<T>,
) {
  const resolved = forwardedProps as SparklineProps<T> &
    CompiledExtensionCarrier;
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    data,
    label,
    description,
    xField,
    yField,
    variant = "line",
    connectMissing = false,
    size = "md",
    tone = "primary",
    baseline,
    showEndPoint = true,
    height,
    className,
    style,
    ...htmlProps
  } = resolved;
  const { points, baselineY } = React.useMemo(
    () => pointsFor(data, xField, yField, baseline),
    [data, xField, yField, baseline],
  );
  const lineSegments = React.useMemo(
    () => sparklineSegments(points, connectMissing),
    [points, connectMissing],
  );
  const lastPoint = [...points].reverse().find((point) => point.y !== null);
  const areaFloor = baselineY ?? VIEW_HEIGHT - PAD_Y;
  const accessibleLabel = description ? `${label}. ${description}` : label;
  const empty = lineSegments.length === 0;
  const scope = useDataVizSemanticSurface(resolved, "chart", "Sparkline");
  const payload = React.useMemo(
    () => ({
      label,
      description,
      instanceKey: resolved.instanceKey,
      context: resolved.extensionContext,
    }),
    [description, label, resolved.extensionContext, resolved.instanceKey],
  );

  return (
    <DataVizSemanticFrame scope={scope} payload={payload}>
      <div
        data-slot="data-viz-sparkline"
        data-tone={tone}
        data-variant={variant}
        data-size={size}
        data-empty={empty ? "true" : "false"}
        className={cn("pm-data-viz-sparkline", className)}
        style={{ height: normalizedSparklineHeight(height, size), ...style }}
        {...htmlProps}
      >
        <svg
          role="img"
          aria-label={accessibleLabel}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio="none"
          width="100%"
          height="100%"
        >
          {baselineY !== undefined ? (
            <line
              className="pm-data-viz-sparkline-baseline"
              x1={PAD_X}
              x2={VIEW_WIDTH - PAD_X}
              y1={baselineY}
              y2={baselineY}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}

          {variant === "area"
            ? lineSegments.map((segment, index) => {
                const first = segment[0]!;
                const last = segment[segment.length - 1]!;
                return (
                  <path
                    key={`area-${index}`}
                    className="pm-data-viz-sparkline-area"
                    d={`${linePath(segment)} L ${last.x} ${areaFloor} L ${first.x} ${areaFloor} Z`}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })
            : null}

          {lineSegments.map((segment, index) => (
            <path
              key={`line-${index}`}
              className="pm-data-viz-sparkline-line"
              d={linePath(segment)}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {empty ? (
            <line
              className="pm-data-viz-sparkline-empty"
              x1={PAD_X}
              x2={VIEW_WIDTH - PAD_X}
              y1={VIEW_HEIGHT / 2}
              y2={VIEW_HEIGHT / 2}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
        </svg>

        {showEndPoint && lastPoint && lastPoint.y !== null ? (
          <span
            aria-hidden="true"
            className="pm-data-viz-sparkline-end"
            style={{
              left: `${(lastPoint.x / VIEW_WIDTH) * 100}%`,
              top: `${(lastPoint.y / VIEW_HEIGHT) * 100}%`,
            }}
          />
        ) : null}
      </div>
    </DataVizSemanticFrame>
  );
}
