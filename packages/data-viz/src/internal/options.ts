import { formatChartDate, formatDataVizValue } from "../format";
import type {
  ChartBarMode,
  ChartDateDisplay,
  ChartDimension,
  ChartGridLines,
  ChartLegend,
  ChartLegendPosition,
  ChartReferenceBand,
  ChartReferenceIntent,
  ChartReferenceLine,
  ComboChartReferenceBand,
  ComboChartReferenceLine,
  ChartRow,
  ChartSeries,
  ChartValueAxis,
  ComboChartSeries,
  CompositionLabelMode,
  DataVizValueFormat,
} from "../types";
import { chartTheme } from "./theme";
import { compositionSlices } from "./data";
import { chartTimeValue } from "./time";

const SERIES_SYMBOLS = [
  "circle",
  "diamond",
  "roundRect",
  "triangle",
  "rect",
] as const;

function rawValue<T extends ChartRow>(row: T, field: string): unknown {
  return (row as unknown as Record<string, unknown>)[field];
}

function numeric(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function xValue(
  value: unknown,
  scale: ChartDimension<ChartRow>["scale"],
): unknown {
  if (scale === "number") return numeric(value);
  if (scale === "time") return chartTimeValue(value);
  return value == null ? "" : String(value);
}

function axisType(scale?: string): "category" | "time" | "value" {
  return scale === "time" ? "time" : scale === "number" ? "value" : "category";
}

const DAY_MS = 24 * 60 * 60 * 1_000;

function timeValue(value: unknown): number | null {
  return chartTimeValue(value);
}

function automaticDateDisplay<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
): ChartDateDisplay {
  if (x.dateDisplay) return x.dateDisplay;

  // Avoid Math.min(...timestamps): long operational time-series can exceed
  // the engine's argument limit and crash the entire chart option factory.
  let min = Infinity;
  let max = -Infinity;
  const include = (raw: unknown) => {
    const stamp = timeValue(raw);
    if (stamp === null) return;
    if (stamp < min) min = stamp;
    if (stamp > max) max = stamp;
  };
  for (const row of data) include(rawValue(row, x.field));
  include(x.min);
  include(x.max);
  if (min === Infinity) return "date-medium";
  const span = max - min;
  const first = new Date(min);
  const last = new Date(max);
  const sameYear = first.getFullYear() === last.getFullYear();

  if (span <= 62 * DAY_MS) return sameYear ? "day-month-short" : "date-medium";
  if (span <= 730 * DAY_MS) return sameYear ? "month-short" : "month-year";
  return "year";
}

function normalizedRotation(value: number | undefined): number | undefined {
  if (value == null || !Number.isFinite(value)) return undefined;
  return Math.max(-90, Math.min(90, value));
}

function usesDataTimeTicks<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
): boolean {
  if (x.scale !== "time") return false;
  if (x.timeTicks === "data") return true;
  if (x.timeTicks === "scale") return false;
  if (x.min != null || x.max != null || data.length < 2 || data.length > 12)
    return false;

  const timestamps = data.map((row) => timeValue(rawValue(row, x.field)));
  if (timestamps.some((value) => value === null)) return false;
  const values = timestamps as number[];
  if (new Set(values).size !== values.length) return false;

  const deltas = values.slice(1).map((value, index) => value - values[index]!);
  const direction = Math.sign(deltas[0] ?? 0);
  if (direction === 0 || deltas.some((delta) => Math.sign(delta) !== direction))
    return false;
  if (deltas.length <= 1) return true;

  const magnitudes = deltas.map(Math.abs);
  const average =
    magnitudes.reduce((sum, value) => sum + value, 0) / magnitudes.length;
  if (average === 0) return false;
  return magnitudes.every(
    (value) => Math.abs(value - average) / average <= 0.2,
  );
}

function temporalLabelRotation<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
): number {
  const explicit = normalizedRotation(x.labelRotation);
  if (explicit !== undefined) return explicit;
  if (x.scale !== "time") return 0;

  const display = automaticDateDisplay(data, x);
  if ((display === "year" || display === "month-short") && data.length <= 6)
    return 0;
  return 35;
}

function tooltipNumber(value: unknown): number {
  // ECharts may pass null/empty values for gaps. Number(null) and Number("")
  // both produce zero, which would incorrectly report a missing observation.
  if (value == null || (typeof value === "string" && value.trim() === ""))
    return NaN;
  if (Array.isArray(value)) return tooltipNumber(value[value.length - 1]);
  if (value && typeof value === "object" && "value" in value) {
    return tooltipNumber((value as { value: unknown }).value);
  }
  return Number(value);
}

/**
 * Keep every numeric presentation path on the same formatter. Axes, tooltips and
 * composition labels must never disagree about compact notation, currency,
 * percentages or duration units.
 */
function valueFormatter(
  format: DataVizValueFormat | undefined,
  locale: string | undefined,
) {
  return (value: unknown) =>
    formatDataVizValue(tooltipNumber(value), format, locale);
}

function seriesData<T extends ChartRow>(
  data: readonly T[],
  x: ChartDimension<T>,
  series: ChartSeries<T>,
  alwaysPair = false,
  dataTimeTicks = false,
  requireFiniteY = false,
): unknown[] {
  const paired =
    alwaysPair ||
    x.scale === "number" ||
    (x.scale === "time" && !dataTimeTicks);
  if (!paired) return data.map((row) => numeric(rawValue(row, series.field)));
  // Skip invalid numeric/time coordinates rather than handing ECharts a
  // [null, value] point that cannot occupy a valid position on either axis.
  // Retain a valid X/null Y pair for line/area gaps; scatter plots have no
  // connectable line and must not hand non-drawable [x, null] dots to ECharts.
  return data.flatMap((row) => {
    const coordinate = xValue(rawValue(row, x.field), x.scale);
    const value = numeric(rawValue(row, series.field));
    return coordinate == null || (requireFiniteY && value === null)
      ? []
      : [[coordinate, value]];
  });
}

function cartesianInteraction(
  kind: "line" | "area" | "column" | "bar" | "scatter",
) {
  if (kind === "column" || kind === "bar") {
    return {
      emphasis: {
        focus: "self" as const,
        blurScope: "coordinateSystem" as const,
        itemStyle: { opacity: 1 },
      },
      blur: { itemStyle: { opacity: 0.34 } },
    };
  }

  if (kind === "scatter") {
    return {
      emphasis: {
        focus: "self" as const,
        blurScope: "coordinateSystem" as const,
        scale: 1.35,
        itemStyle: { opacity: 1 },
      },
      blur: { itemStyle: { opacity: 0.22 } },
    };
  }

  if (kind === "area") {
    return {
      emphasis: {
        focus: "series" as const,
        blurScope: "coordinateSystem" as const,
        lineStyle: { opacity: 1, width: 3 },
        itemStyle: { opacity: 1 },
        areaStyle: { opacity: 0.2 },
      },
      blur: {
        lineStyle: { opacity: 0.3 },
        itemStyle: { opacity: 0.35 },
        areaStyle: { opacity: 0.05 },
      },
    };
  }

  return {
    emphasis: {
      focus: "series" as const,
      blurScope: "coordinateSystem" as const,
      lineStyle: { opacity: 1, width: 3 },
      itemStyle: { opacity: 1 },
    },
    blur: {
      lineStyle: { opacity: 0.3 },
      itemStyle: { opacity: 0.35 },
    },
  };
}

function comboInteraction(type: ComboChartSeries<ChartRow>["type"]) {
  if (type === "column") {
    return {
      emphasis: {
        focus: "series" as const,
        blurScope: "coordinateSystem" as const,
        itemStyle: { opacity: 1 },
      },
      blur: { itemStyle: { opacity: 0.34 } },
    };
  }

  return {
    emphasis: {
      focus: "series" as const,
      blurScope: "coordinateSystem" as const,
      lineStyle: { opacity: 1, width: 3 },
      itemStyle: { opacity: 1 },
    },
    blur: {
      lineStyle: { opacity: 0.3 },
      itemStyle: { opacity: 0.35 },
    },
  };
}

function motionEnabled(): boolean {
  return !(
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function normalizedTickCount(value: number | undefined): number | undefined {
  if (value == null || !Number.isFinite(value)) return undefined;
  return Math.max(2, Math.min(12, Math.round(value)));
}

function normalizedBound(
  value: number | string | Date | undefined,
  scale?: string,
): unknown {
  if (value == null || scale === "category" || !scale) return undefined;
  if (scale === "number")
    return typeof value === "number" && Number.isFinite(value)
      ? value
      : undefined;
  const timestamp = chartTimeValue(value);
  return timestamp === null ? undefined : timestamp;
}

function validNumber(value: number | undefined): number | undefined {
  return value != null && Number.isFinite(value) ? value : undefined;
}

function resolvedSeriesLegend(
  legend: ChartLegend | undefined,
  seriesCount: number,
): ChartLegend | undefined {
  if (legend !== undefined) return legend;
  return seriesCount > 1 ? true : false;
}

function legendPosition(
  legend: ChartLegend | undefined,
  fallback: ChartLegendPosition,
): ChartLegendPosition {
  return typeof legend === "object" ? (legend.position ?? fallback) : fallback;
}

function legendOption(
  theme: ReturnType<typeof chartTheme>,
  legend: ChartLegend | undefined,
  fallback: ChartLegendPosition,
) {
  if (legend === false) return undefined;
  const position = legendPosition(legend, fallback);
  const interactive =
    typeof legend === "object" ? legend.interactive === true : false;
  const placement =
    position === "top"
      ? { top: 4, left: "center" }
      : position === "bottom"
        ? { bottom: 0, left: "center" }
        : position === "left"
          ? { left: 0, top: "middle", orient: "vertical" as const }
          : { right: 0, top: "middle", orient: "vertical" as const };
  return {
    ...placement,
    selectedMode: interactive,
    itemWidth: 16,
    itemHeight: 9,
    itemGap: 16,
    textStyle: {
      color: theme.foreground,
      fontFamily: theme.fontFamily,
      fontSize: theme.fontSizeLegend,
      fontWeight: 500,
    },
  };
}

function compositionLegendOption<T extends ChartRow>(
  theme: ReturnType<typeof chartTheme>,
  legend: ChartLegend | undefined,
  fallback: ChartLegendPosition,
  data: readonly T[],
  categoryField: string,
  valueField: string,
  valueFormat: DataVizValueFormat | undefined,
  locale: string | undefined,
) {
  const base = legendOption(theme, legend, fallback);
  if (
    !base ||
    typeof legend !== "object" ||
    !legend.values ||
    legend.values === "none"
  ) {
    return base;
  }

  const values = new Map<string, number>();
  let total = 0;
  for (const slice of compositionSlices(data, categoryField, valueField)) {
    values.set(slice.name, slice.value);
    total += slice.value;
  }
  const formatValue = valueFormatter(valueFormat, locale);
  const formatPercent = valueFormatter(
    { type: "percent", input: "percent", maximumFractionDigits: 0 },
    locale,
  );

  return {
    ...base,
    formatter: (name: string) => {
      const value = values.get(name) ?? 0;
      const rendered =
        legend.values === "percent"
          ? formatPercent(total > 0 ? (value / total) * 100 : 0)
          : formatValue(value);
      return `{label|${name}}{value|${rendered}}`;
    },
    textStyle: {
      ...base.textStyle,
      rich: {
        label: {
          color: theme.foreground,
          width: 96,
          fontFamily: theme.fontFamily,
          fontSize: theme.fontSizeLegend,
          fontWeight: 500,
        },
        value: {
          color: theme.foreground,
          width: 38,
          align: "right" as const,
          fontFamily: theme.fontFamily,
          fontSize: theme.fontSizeLegend,
          fontWeight: 700,
        },
      },
    },
  };
}

function gridForLegend(
  legend: ChartLegend | undefined,
  fallback: ChartLegendPosition,
  hasRightAxis = false,
  xAxisNeedsExtraBottom = false,
) {
  const extraBottom = xAxisNeedsExtraBottom ? 12 : 0;
  if (legend === false) {
    return {
      left: 18,
      right: hasRightAxis ? 52 : 18,
      top: 24,
      bottom: 28 + extraBottom,
      containLabel: true,
    };
  }
  const position = legendPosition(legend, fallback);
  return {
    left: position === "left" ? 104 : 18,
    right: position === "right" ? 104 : hasRightAxis ? 52 : 18,
    top: position === "top" ? 44 : 24,
    bottom: (position === "bottom" ? 50 : 28) + extraBottom,
    containLabel: true,
  };
}

function tooltipOption(
  theme: ReturnType<typeof chartTheme>,
  trigger: "axis" | "item",
  pointer: "line" | "shadow" = "line",
) {
  return {
    trigger,
    renderMode: "richText" as const,
    confine: true,
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderWidth: 1,
    padding: [8, 10],
    textStyle: {
      color: theme.foreground,
      fontFamily: theme.fontFamily,
      fontSize: theme.fontSizeTooltip,
      lineHeight: 18,
    },
    ...(trigger === "axis"
      ? {
          axisPointer: {
            type: pointer,
            lineStyle: { color: theme.muted, opacity: 0.45, width: 1 },
            shadowStyle: { color: theme.border, opacity: 0.22 },
          },
        }
      : {}),
  };
}

function showGridLine(
  gridLines: ChartGridLines | undefined,
  axis: "value" | "category",
) {
  const mode = gridLines ?? "value";
  return mode === "both" || mode === axis;
}

function dimensionAxis<T extends ChartRow>(
  theme: ReturnType<typeof chartTheme>,
  data: readonly T[],
  x: ChartDimension<T>,
  locale: string | undefined,
  screenAxis: "x" | "y",
  gridLines: ChartGridLines | undefined,
  dataTimeTicks = false,
) {
  const type = dataTimeTicks ? "category" : axisType(x.scale);
  const dateDisplay =
    x.scale === "time" ? automaticDateDisplay(data, x) : undefined;
  const dataValues =
    type === "category"
      ? data.map((row) => {
          const value = rawValue(row, x.field);
          return dataTimeTicks
            ? formatChartDate(
                xValue(value, "time") as string | number | Date,
                dateDisplay,
                locale,
              )
            : xValue(value, "category");
        })
      : undefined;
  const formatter =
    x.scale === "time" && !dataTimeTicks
      ? (value: unknown) =>
          formatChartDate(value as string | number | Date, dateDisplay, locale)
      : type === "value"
        ? valueFormatter(x.format, locale)
        : undefined;
  const rotation = screenAxis === "x" ? temporalLabelRotation(data, x) : 0;
  // Horizontal bar charts already name every category in the Y-axis tick labels.
  // Repeating the dimension title (for example "Customer" or "Lane") above
  // that label column adds noise and consumes plot space, so keep it semantic
  // in the public config but do not render it as a visual axis title.
  const showDimensionTitle = Boolean(x.label) && screenAxis !== "y";

  return {
    type,
    // ECharts categorical Y axes otherwise paint the first row at the bottom.
    // Rankings must keep the source's first item at the top of horizontal bars.
    ...(screenAxis === "y" && type === "category" ? { inverse: true } : {}),
    ...(dataValues ? { data: dataValues } : {}),
    ...(dataTimeTicks ? { boundaryGap: true } : {}),
    ...(!dataTimeTicks && normalizedBound(x.min, x.scale) !== undefined
      ? { min: normalizedBound(x.min, x.scale) }
      : {}),
    ...(!dataTimeTicks && normalizedBound(x.max, x.scale) !== undefined
      ? { max: normalizedBound(x.max, x.scale) }
      : {}),
    ...(showDimensionTitle
      ? {
          name: x.label,
          nameLocation: "middle" as const,
          nameGap: rotation === 0 ? 28 : 46,
          nameTextStyle: {
            color: theme.muted,
            fontFamily: theme.fontFamily,
            fontSize: theme.fontSizeAxis,
            fontWeight: 500,
          },
        }
      : {}),
    axisLine: {
      show: screenAxis === "x",
      lineStyle: { color: theme.border, opacity: 0.85 },
    },
    axisTick: { show: false },
    axisLabel: {
      color: theme.muted,
      hideOverlap: true,
      fontFamily: theme.fontFamily,
      fontSize: theme.fontSizeAxis,
      lineHeight: 15,
      margin: screenAxis === "x" ? 10 : 8,
      ...(screenAxis === "x" ? { rotate: rotation } : {}),
      ...(dataTimeTicks ? { interval: 0 } : {}),
      ...(formatter ? { formatter } : {}),
    },
    splitLine: {
      show: showGridLine(gridLines, "category"),
      lineStyle: {
        color: theme.border,
        opacity: theme.isDark ? 0.56 : 0.42,
        type: "dashed",
      },
    },
  };
}

function valueAxis(
  theme: ReturnType<typeof chartTheme>,
  axis: ChartValueAxis | undefined,
  locale: string | undefined,
  fallbackFormat: DataVizValueFormat | undefined,
  screenAxis: "x" | "y",
  gridLines: ChartGridLines | undefined,
  defaultIncludeZero: boolean,
  position?: "left" | "right",
  showSplitLine = true,
) {
  const min = validNumber(axis?.min);
  const max = validNumber(axis?.max);
  const includeZero = axis?.includeZero ?? defaultIncludeZero;
  const format = axis?.format ?? fallbackFormat;
  const formatter = valueFormatter(format, locale);

  return {
    type: "value" as const,
    scale: !includeZero,
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(normalizedTickCount(axis?.tickCount) !== undefined
      ? { splitNumber: normalizedTickCount(axis?.tickCount) }
      : {}),
    ...(position ? { position } : {}),
    ...(axis?.label
      ? {
          name: axis.label,
          nameLocation:
            screenAxis === "x" ? ("middle" as const) : ("end" as const),
          nameGap: screenAxis === "x" ? 30 : 10,
          nameRotate: 0,
          nameTextStyle: {
            color: theme.muted,
            fontFamily: theme.fontFamily,
            fontSize: theme.fontSizeAxis,
            fontWeight: 500,
            ...(screenAxis === "y"
              ? { align: position === "right" ? "right" : "left" }
              : {}),
          },
        }
      : {}),
    axisLine: {
      show: screenAxis === "x",
      lineStyle: { color: theme.border, opacity: 0.85 },
    },
    axisTick: { show: false },
    axisLabel: {
      color: theme.muted,
      fontFamily: theme.fontFamily,
      fontSize: theme.fontSizeAxis,
      lineHeight: 15,
      margin: 8,
      formatter,
    },
    splitLine: {
      show: showSplitLine && showGridLine(gridLines, "value"),
      lineStyle: { color: theme.border, opacity: theme.isDark ? 0.76 : 0.62 },
    },
  };
}

function referenceColor(
  theme: ReturnType<typeof chartTheme>,
  intent: ChartReferenceIntent | undefined,
) {
  switch (intent) {
    case "target":
      return theme.primary;
    case "success":
      return theme.success;
    case "warning":
      return theme.warning;
    case "danger":
      return theme.danger;
    default:
      return theme.muted;
  }
}

function alphaColor(color: string, alpha: number): string {
  const match = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(
    color,
  );
  if (!match) return color;
  return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})`;
}

function referenceAnnotationLabel(
  theme: ReturnType<typeof chartTheme>,
  color: string,
  position: string,
) {
  return {
    show: true,
    color,
    position,
    rotate: 0,
    distance: 6,
    backgroundColor: alphaColor(theme.background, 0.96),
    borderColor: alphaColor(color, theme.isDark ? 0.42 : 0.28),
    borderWidth: 1,
    padding: [3, 6],
    borderRadius: 4,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSizeLabel,
    fontWeight: 600,
  };
}

function referenceMarkLine(
  theme: ReturnType<typeof chartTheme>,
  references: readonly ChartReferenceLine[] | undefined,
  orientation: "vertical" | "horizontal",
) {
  const valid = (references ?? []).filter((line) =>
    Number.isFinite(line.value),
  );
  if (valid.length === 0) return undefined;
  return {
    symbol: "none",
    silent: true,
    animation: false,
    data: valid.map((line) => {
      const color = referenceColor(theme, line.intent);
      return {
        ...(orientation === "vertical"
          ? { yAxis: line.value }
          : { xAxis: line.value }),
        ...(line.label ? { name: line.label } : {}),
        lineStyle: {
          color: alphaColor(color, 0.88),
          type: "dashed",
          width: 1.25,
        },
        label: {
          ...referenceAnnotationLabel(theme, color, "insideEndTop"),
          show: Boolean(line.label),
          formatter: line.label ?? "",
        },
      };
    }),
  };
}

function referenceMarkArea(
  theme: ReturnType<typeof chartTheme>,
  bands: readonly ChartReferenceBand[] | undefined,
  orientation: "vertical" | "horizontal",
) {
  const valid = (bands ?? []).filter(
    (band) =>
      Number.isFinite(band.from) &&
      Number.isFinite(band.to) &&
      band.from !== band.to,
  );
  if (valid.length === 0) return undefined;

  return {
    silent: true,
    animation: false,
    data: valid.map((band) => {
      const color = referenceColor(theme, band.intent);
      const from = Math.min(band.from, band.to);
      const to = Math.max(band.from, band.to);
      return [
        {
          ...(orientation === "vertical" ? { yAxis: from } : { xAxis: from }),
          ...(band.label ? { name: band.label } : {}),
          itemStyle: {
            color: alphaColor(color, theme.isDark ? 0.055 : 0.04),
            borderColor: alphaColor(color, theme.isDark ? 0.5 : 0.38),
            borderWidth: 1,
          },
          label: {
            ...referenceAnnotationLabel(theme, color, "insideTopLeft"),
            show: Boolean(band.label),
            formatter: band.label ?? "",
          },
        },
        orientation === "vertical" ? { yAxis: to } : { xAxis: to },
      ];
    }),
  };
}

function barVisual(
  horizontal: boolean,
  stacked: boolean,
  isStackEnd: boolean,
  seriesCount: number,
) {
  const rounded = !stacked || isStackEnd;
  return {
    barMaxWidth: seriesCount > 1 && !stacked ? 28 : 36,
    barCategoryGap: "38%",
    barGap: "18%",
    itemStyle: {
      borderRadius: rounded ? (horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]) : 0,
    },
  };
}

/**
 * ECharts applies one radius to every point by default. For an unstacked
 * negative bar the exposed cap is on the opposite side of the zero baseline.
 * Keep the normal fast numeric data path; only negative points need an item
 * override. Stacks retain their renderer-managed segment boundaries.
 */
function signedBarData(
  values: unknown[],
  horizontal: boolean,
  stacked: boolean,
): unknown[] {
  if (stacked) return values;
  return values.map((value) => {
    const amount = Array.isArray(value) ? value[value.length - 1] : value;
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount >= 0)
      return value;
    return {
      value,
      itemStyle: {
        borderRadius: horizontal ? [4, 0, 0, 4] : [0, 0, 4, 4],
      },
    };
  });
}

function lineVisual(
  theme: ReturnType<typeof chartTheme>,
  index: number,
  pointCount: number,
  seriesCount = 1,
) {
  const lineType =
    seriesCount <= 1
      ? "solid"
      : index % 3 === 1
        ? "dashed"
        : index % 3 === 2
          ? "dotted"
          : "solid";
  return {
    symbol: SERIES_SYMBOLS[index % SERIES_SYMBOLS.length],
    symbolSize: seriesCount > 1 ? 5.5 : 5,
    showSymbol: pointCount <= 12,
    lineStyle: {
      width: seriesCount > 1 ? 2.5 : 2.25,
      type: lineType,
      opacity: theme.isDark ? 1 : 0.96,
    },
    itemStyle: {
      borderColor: theme.background,
      borderWidth: 1.75,
    },
  };
}

function scatterVisual(theme: ReturnType<typeof chartTheme>, index: number) {
  return {
    z: 3,
    symbol: SERIES_SYMBOLS[index % SERIES_SYMBOLS.length],
    symbolSize: 11,
    itemStyle: {
      opacity: 0.96,
      borderColor: theme.background,
      borderWidth: 2,
    },
  };
}

export function cartesianOption<T extends ChartRow>(
  element: HTMLElement,
  config: {
    data: readonly T[];
    x: ChartDimension<T>;
    y?: ChartValueAxis;
    series: readonly ChartSeries<T>[];
    kind: "line" | "area" | "column" | "bar" | "scatter";
    legend?: ChartLegend;
    gridLines?: ChartGridLines;
    referenceLines?: readonly ChartReferenceLine[];
    referenceBands?: readonly ChartReferenceBand[];
    mode?: ChartBarMode;
    stackedArea?: boolean;
    connectMissing?: boolean;
    locale?: string;
  },
) {
  const theme = chartTheme(element);
  const horizontal = config.kind === "bar";
  const resolvedLegend = resolvedSeriesLegend(
    config.legend,
    config.series.length,
  );
  const dataTimeTicks = usesDataTimeTicks(config.data, config.x);
  // Cumulative filled areas encode magnitude from the baseline. Do not
  // truncate that baseline unless a consumer explicitly opts out.
  const defaultIncludeZero =
    config.kind === "column" ||
    config.kind === "bar" ||
    (config.kind === "area" && config.stackedArea === true);
  const primaryFormat = config.y?.format ?? config.series[0]?.format;
  const categoryAxis = dimensionAxis(
    theme,
    config.data,
    config.x,
    config.locale,
    horizontal ? "y" : "x",
    config.gridLines,
    dataTimeTicks,
  );
  const primaryValueAxis = valueAxis(
    theme,
    config.y,
    config.locale,
    primaryFormat,
    horizontal ? "x" : "y",
    config.gridLines,
    defaultIncludeZero,
  );
  const references = referenceMarkLine(
    theme,
    config.referenceLines,
    horizontal ? "horizontal" : "vertical",
  );
  const referenceBands = referenceMarkArea(
    theme,
    config.referenceBands,
    horizontal ? "horizontal" : "vertical",
  );

  return {
    aria: { enabled: true, decal: { show: false } },
    color: theme.palette,
    backgroundColor: "transparent",
    textStyle: { fontFamily: theme.fontFamily, color: theme.foreground },
    animation: motionEnabled(),
    animationDuration: 180,
    grid: gridForLegend(
      resolvedLegend,
      "top",
      false,
      !horizontal && config.x.scale === "time" && Boolean(config.x.label),
    ),
    legend: legendOption(theme, resolvedLegend, "top"),
    tooltip: tooltipOption(
      theme,
      config.kind === "scatter" ? "item" : "axis",
      config.kind === "column" || config.kind === "bar" ? "shadow" : "line",
    ),
    xAxis: horizontal ? primaryValueAxis : categoryAxis,
    yAxis: horizontal ? categoryAxis : primaryValueAxis,
    series: config.series.map((series, index) => ({
      name: series.label,
      type:
        config.kind === "column" || config.kind === "bar"
          ? "bar"
          : config.kind === "scatter"
            ? "scatter"
            : "line",
      ...(config.kind === "area"
        ? {
            areaStyle: {
              opacity: config.stackedArea
                ? theme.isDark
                  ? 0.18
                  : 0.14
                : config.series.length > 1
                  ? theme.isDark
                    ? 0.11
                    : 0.075
                  : theme.isDark
                    ? 0.14
                    : 0.11,
            },
          }
        : {}),
      ...(config.kind === "area" && config.stackedArea
        ? { stack: "area-total" }
        : {}),
      ...((config.kind === "column" || config.kind === "bar") &&
      config.mode === "stacked"
        ? { stack: "bar-total" }
        : {}),
      ...(config.kind === "line" || config.kind === "area"
        ? { connectNulls: config.connectMissing === true }
        : {}),
      data:
        config.kind === "bar" || config.kind === "column"
          ? signedBarData(
              seriesData(config.data, config.x, series, false, dataTimeTicks),
              horizontal,
              config.mode === "stacked",
            )
          : seriesData(
              config.data,
              config.x,
              series,
              config.kind === "scatter",
              dataTimeTicks,
              config.kind === "scatter",
            ),
      ...(config.kind === "column" || config.kind === "bar"
        ? barVisual(
            horizontal,
            config.mode === "stacked",
            index === config.series.length - 1,
            config.series.length,
          )
        : {}),
      ...(config.kind === "line" || config.kind === "area"
        ? lineVisual(theme, index, config.data.length, config.series.length)
        : {}),
      ...(config.kind === "scatter" ? scatterVisual(theme, index) : {}),
      tooltip: {
        valueFormatter: valueFormatter(
          series.format ?? config.y?.format,
          config.locale,
        ),
      },
      ...(index === 0 && references ? { markLine: references } : {}),
      ...(index === 0 && referenceBands ? { markArea: referenceBands } : {}),
      ...cartesianInteraction(config.kind),
    })),
  };
}

export function comboOption<T extends ChartRow>(
  element: HTMLElement,
  config: {
    data: readonly T[];
    x: ChartDimension<T>;
    y?: ChartValueAxis;
    secondaryY?: ChartValueAxis;
    series: readonly ComboChartSeries<T>[];
    legend?: ChartLegend;
    gridLines?: ChartGridLines;
    referenceLines?: readonly ComboChartReferenceLine[];
    referenceBands?: readonly ComboChartReferenceBand[];
    columnMode?: ChartBarMode;
    locale?: string;
  },
) {
  const theme = chartTheme(element);
  const resolvedLegend = resolvedSeriesLegend(
    config.legend,
    config.series.length,
  );
  const dataTimeTicks = usesDataTimeTicks(config.data, config.x);
  const hasSecondary =
    Boolean(config.secondaryY) ||
    config.series.some((series) => series.axis === "secondary");
  const primarySeries = config.series.filter(
    (series) => (series.axis ?? "primary") === "primary",
  );
  const secondarySeries = config.series.filter(
    (series) => series.axis === "secondary",
  );
  const primaryFormat = config.y?.format ?? primarySeries[0]?.format;
  const secondaryFormat =
    config.secondaryY?.format ?? secondarySeries[0]?.format;
  const xAxis = dimensionAxis(
    theme,
    config.data,
    config.x,
    config.locale,
    "x",
    config.gridLines,
    dataTimeTicks,
  );
  const primaryAxis = valueAxis(
    theme,
    config.y,
    config.locale,
    primaryFormat,
    "y",
    config.gridLines,
    primarySeries.some((series) => series.type === "column"),
    "left",
  );
  const secondaryAxis = hasSecondary
    ? valueAxis(
        theme,
        config.secondaryY,
        config.locale,
        secondaryFormat,
        "y",
        config.gridLines,
        secondarySeries.some((series) => series.type === "column"),
        "right",
        false,
      )
    : undefined;
  const primaryReferences = referenceMarkLine(
    theme,
    config.referenceLines?.filter(
      (line) => (line.axis ?? "primary") === "primary",
    ),
    "vertical",
  );
  const secondaryReferences = referenceMarkLine(
    theme,
    config.referenceLines?.filter((line) => line.axis === "secondary"),
    "vertical",
  );
  const primaryBands = referenceMarkArea(
    theme,
    config.referenceBands?.filter(
      (band) => (band.axis ?? "primary") === "primary",
    ),
    "vertical",
  );
  const secondaryBands = referenceMarkArea(
    theme,
    config.referenceBands?.filter((band) => band.axis === "secondary"),
    "vertical",
  );
  const firstPrimaryIndex = config.series.findIndex(
    (series) => (series.axis ?? "primary") === "primary",
  );
  const firstSecondaryIndex = config.series.findIndex(
    (series) => series.axis === "secondary",
  );
  const lineSeries = config.series.filter((series) => series.type === "line");

  return {
    aria: { enabled: true, decal: { show: false } },
    color: theme.palette,
    backgroundColor: "transparent",
    textStyle: { fontFamily: theme.fontFamily, color: theme.foreground },
    animation: motionEnabled(),
    animationDuration: 180,
    grid: gridForLegend(
      resolvedLegend,
      "top",
      hasSecondary,
      config.x.scale === "time" && Boolean(config.x.label),
    ),
    legend: legendOption(theme, resolvedLegend, "top"),
    tooltip: tooltipOption(theme, "axis", "shadow"),
    xAxis,
    yAxis: hasSecondary ? [primaryAxis, secondaryAxis] : primaryAxis,
    series: config.series.map((series, index) => {
      const lineOrdinal =
        series.type === "line"
          ? config.series
              .slice(0, index + 1)
              .filter((candidate) => candidate.type === "line").length - 1
          : 0;
      return {
        name: series.label,
        type: series.type === "column" ? "bar" : "line",
        yAxisIndex: series.axis === "secondary" ? 1 : 0,
        ...(series.type === "column" && config.columnMode === "stacked"
          ? {
              stack:
                series.axis === "secondary"
                  ? "combo-columns-secondary"
                  : "combo-columns-primary",
            }
          : {}),
        ...(series.type === "line"
          ? { connectNulls: series.connectMissing === true }
          : {}),
        data:
          series.type === "column"
            ? signedBarData(
                seriesData(config.data, config.x, series, false, dataTimeTicks),
                false,
                config.columnMode === "stacked",
              )
            : seriesData(config.data, config.x, series, false, dataTimeTicks),
        ...(series.type === "column"
          ? barVisual(
              false,
              config.columnMode === "stacked",
              index ===
                config.series.reduce(
                  (last, candidate, candidateIndex) =>
                    candidate.type === "column" &&
                    (candidate.axis ?? "primary") === (series.axis ?? "primary")
                      ? candidateIndex
                      : last,
                  -1,
                ),
              config.series.filter(
                (candidate) =>
                  candidate.type === "column" &&
                  (candidate.axis ?? "primary") === (series.axis ?? "primary"),
              ).length,
            )
          : lineVisual(
              theme,
              lineOrdinal,
              config.data.length,
              lineSeries.length,
            )),
        tooltip: {
          valueFormatter: valueFormatter(
            series.format ??
              (series.axis === "secondary"
                ? config.secondaryY?.format
                : config.y?.format),
            config.locale,
          ),
        },
        ...(index === firstPrimaryIndex && primaryReferences
          ? { markLine: primaryReferences }
          : {}),
        ...(index === firstSecondaryIndex && secondaryReferences
          ? { markLine: secondaryReferences }
          : {}),
        ...(index === firstPrimaryIndex && primaryBands
          ? { markArea: primaryBands }
          : {}),
        ...(index === firstSecondaryIndex && secondaryBands
          ? { markArea: secondaryBands }
          : {}),
        ...comboInteraction(series.type),
      };
    }),
  };
}

function compositionLabel(
  mode: CompositionLabelMode | undefined,
  valueFormat: DataVizValueFormat | undefined,
  locale: string | undefined,
  theme: ReturnType<typeof chartTheme>,
) {
  const resolved = mode ?? "none";
  if (resolved === "none") return { show: false };
  return {
    show: true,
    color: theme.foreground,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSizeLabel,
    fontWeight: 500,
    lineHeight: 15,
    formatter: (params: {
      name?: string;
      value?: unknown;
      percent?: number;
    }) => {
      const name = params.name ?? "";
      const value = formatDataVizValue(
        tooltipNumber(params.value),
        valueFormat,
        locale,
      );
      const percent = formatDataVizValue(
        params.percent ?? 0,
        {
          type: "percent",
          input: "percent",
          maximumFractionDigits: 1,
        },
        locale,
      );
      if (resolved === "value") return value;
      if (resolved === "percent") return percent;
      if (resolved === "category-and-percent") return `${name} · ${percent}`;
      return name;
    },
  };
}

function compositionToneColor(
  theme: ReturnType<typeof chartTheme>,
  tone: unknown,
): string | undefined {
  switch (tone) {
    case "primary":
      return theme.primary;
    case "success":
      return theme.success;
    case "warning":
      return theme.warning;
    case "danger":
      return theme.danger;
    case "info":
      return theme.primary;
    case "neutral":
      return theme.muted;
    default:
      return undefined;
  }
}

export function pieOption<T extends ChartRow>(
  element: HTMLElement,
  config: {
    data: readonly T[];
    categoryField: string;
    valueField: string;
    toneField?: string;
    valueFormat?: DataVizValueFormat;
    donut?: boolean;
    legend?: ChartLegend;
    labels?: CompositionLabelMode;
    locale?: string;
  },
) {
  const theme = chartTheme(element);
  const position = legendPosition(config.legend, "bottom");
  const resolvedLabels =
    config.labels ??
    (config.legend === false ? "category-and-percent" : "none");
  const hasOutsideLabels = resolvedLabels !== "none";
  const legendShowsValues =
    typeof config.legend === "object" &&
    config.legend.values != null &&
    config.legend.values !== "none";
  const center =
    config.legend === false
      ? ["50%", "50%"]
      : position === "left"
        ? [legendShowsValues ? "68%" : "60%", "50%"]
        : position === "right"
          ? [legendShowsValues ? "32%" : "40%", "50%"]
          : position === "top"
            ? ["50%", "56%"]
            : ["50%", "44%"];

  return {
    aria: { enabled: true, decal: { show: false } },
    color: theme.palette,
    backgroundColor: "transparent",
    textStyle: { fontFamily: theme.fontFamily, color: theme.foreground },
    animation: motionEnabled(),
    animationDuration: 180,
    tooltip: {
      ...tooltipOption(theme, "item"),
      valueFormatter: valueFormatter(config.valueFormat, config.locale),
    },
    legend: compositionLegendOption(
      theme,
      config.legend,
      "bottom",
      config.data,
      config.categoryField,
      config.valueField,
      config.valueFormat,
      config.locale,
    ),
    series: [
      {
        type: "pie",
        radius: config.donut
          ? ["56%", "76%"]
          : hasOutsideLabels
            ? "64%"
            : "72%",
        center,
        minAngle: 2,
        padAngle: 1.5,
        avoidLabelOverlap: true,
        data: compositionSlices(
          config.data,
          config.categoryField,
          config.valueField,
          config.toneField,
        ).map((slice) => {
          const color = compositionToneColor(theme, slice.tone);
          return {
            name: slice.name,
            value: slice.value,
            ...(color ? { itemStyle: { color } } : {}),
          };
        }),
        label: compositionLabel(
          resolvedLabels,
          config.valueFormat,
          config.locale,
          theme,
        ),
        labelLine: {
          show: hasOutsideLabels,
          length: 10,
          length2: 8,
          smooth: 0.2,
          lineStyle: { color: theme.muted, opacity: 0.55 },
        },
        labelLayout: { hideOverlap: true, moveOverlap: "shiftY" },
        itemStyle: {
          borderColor: theme.background,
          borderWidth: 2,
          borderRadius: 3,
        },
        emphasis: {
          focus: "self",
          blurScope: "series",
          scale: false,
          itemStyle: { opacity: 1 },
        },
        blur: { itemStyle: { opacity: 0.34 } },
      },
    ],
  };
}
