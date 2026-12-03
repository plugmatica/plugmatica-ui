import type { SemanticExtensionProps } from "@plugmatica/ui-kit/semantic";

/** Platform-owned semantic tones. They describe meaning, never arbitrary colour. */
export type DataVizTone =
  | "neutral"
  | "primary"
  | "success"
  | "info"
  | "warning"
  | "danger";

/** Number notation used by locale-aware formatters. */
export type DataVizNumberNotation = "standard" | "compact";

/** Declarative, locale-aware value formatting shared by axes, tooltips and metrics. */
export type DataVizValueFormat =
  | {
      type: "number";
      notation?: DataVizNumberNotation;
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
    }
  | { type: "integer"; notation?: DataVizNumberNotation }
  | {
      type: "percent";
      /** `percent` means 42 renders as 42%; `fraction` means 0.42 renders as 42%. */
      input?: "percent" | "fraction";
      maximumFractionDigits?: number;
    }
  | {
      type: "currency";
      /** ISO 4217 currency code, for example `GBP` or `EUR`. */
      currency: string;
      notation?: DataVizNumberNotation;
      maximumFractionDigits?: number;
    }
  | { type: "duration"; unit: "millisecond" | "second" | "minute" | "hour" };

/** X-axis scale semantics. Omitted scale means categorical. */
export type ChartScale = "category" | "time" | "number";
/** Temporal tick strategy. `auto` preserves small regular source buckets where practical. */
export type ChartTimeTicks = "auto" | "data" | "scale";
/** Record-like source row accepted by public Data Viz components. */
export type ChartRow = object;
/** String field names available on a chart row. */
export type FieldOf<T extends ChartRow> = Extract<keyof T, string>;
/** String field names whose non-null values are numeric. */
export type NumericFieldOf<T extends ChartRow> = Extract<
  {
    [K in keyof T]-?: NonNullable<T[K]> extends number ? K : never;
  }[keyof T],
  string
>;

/** Locale-aware date/time label presets. */
export type ChartDateDisplay =
  | "date-short"
  | "date-medium"
  | "day-month-short"
  | "month-short"
  | "month-year"
  | "year"
  | "time-short";

/** Declarative X dimension used by cartesian and combo charts. */
export interface ChartDimension<T extends ChartRow> {
  /** Source field used for the X/category dimension. */
  field: FieldOf<T>;
  /** Optional semantic axis title. Horizontal bar charts keep it non-visual to avoid duplication. */
  label?: string;
  /** Category by default. Use `time` for temporal values and `number` for continuous numeric X axes. */
  scale?: ChartScale;
  /** Number formatting for numeric X axes. */
  format?: DataVizValueFormat;
  /** Locale-aware temporal labels. Omit to let Plugmatica choose from the visible time span. */
  dateDisplay?: ChartDateDisplay;
  /** Tick strategy for temporal axes. */
  timeTicks?: ChartTimeTicks;
  /** Explicit tick-label rotation in degrees. Temporal X axes choose this automatically when omitted. */
  labelRotation?: number;
  /** Explicit lower domain bound for number/time axes. Ignored for category axes. */
  min?: number | string | Date;
  /** Explicit upper domain bound for number/time axes. Ignored for category axes. */
  max?: number | string | Date;
}

/** Numeric X dimension required by ScatterChart. */
export interface NumericChartDimension<T extends ChartRow>
  extends Omit<
    ChartDimension<T>,
    "field" | "scale" | "dateDisplay" | "timeTicks" | "min" | "max"
  > {
  /** Numeric source field plotted on the X axis. */
  field: NumericFieldOf<T>;
  /** Scatter dimensions always use a continuous numeric scale. */
  scale: "number";
  /** Optional lower X-domain bound. */
  min?: number;
  /** Optional upper X-domain bound. */
  max?: number;
}

/** Declarative quantitative value-axis configuration. */
export interface ChartValueAxis {
  /** Optional semantic axis title. */
  label?: string;
  /** Explicit lower bound. */
  min?: number;
  /** Explicit upper bound. */
  max?: number;
  /**
   * Whether automatic bounds should include zero. Defaults to true for bar/column
   * charts and false for line/area/scatter charts.
   */
  includeZero?: boolean;
  /** Approximate major tick count. Values are normalized to a safe 2-12 range. */
  tickCount?: number;
  /** Locale-aware tick formatting. */
  format?: DataVizValueFormat;
}

/** One quantitative series in a chart. */
export interface ChartSeries<T extends ChartRow> {
  /** Numeric source field. */
  field: NumericFieldOf<T>;
  /** Translated human-facing series label. */
  label: string;
  /** Locale-aware tooltip/value formatting. */
  format?: DataVizValueFormat;
}

/** Value-axis assignment for combo series and annotations. */
export type ChartAxisSide = "primary" | "secondary";

/** Series configuration specific to ComboChart. */
export interface ComboChartSeries<T extends ChartRow> extends ChartSeries<T> {
  /** Renderer family used for this series. */
  type: "line" | "column";
  /** Primary by default. Use secondary only for a genuinely different unit. */
  axis?: ChartAxisSide;
  /** Applies only to line series. */
  connectMissing?: boolean;
}

/** Supported platform-owned legend placements. */
export type ChartLegendPosition = "top" | "bottom" | "left" | "right";

/** Shared legend behaviour for cartesian and composition charts. */
export interface ChartLegendOptions {
  /** Legend placement. Defaults to the chart-family platform position. */
  position?: ChartLegendPosition;
  /**
   * Composition charts can append each slice value or percentage to its legend
   * label. Cartesian charts ignore this option because their legend describes
   * series rather than one categorical total.
   */
  values?: "none" | "value" | "percent";
  /**
   * Enable pointer legend toggling. Defaults to false so the legend remains
   * explanatory and does not expose mouse-only functionality by default.
   */
  interactive?: boolean;
}

/** `true` shows a platform-positioned explanatory legend; `false` hides it. */
export type ChartLegend = boolean | ChartLegendOptions;
/** Grid-line visibility by dimension. Defaults to value-axis grid lines. */
export type ChartGridLines = "none" | "value" | "category" | "both";
/** Grouped by default; use stacked only for additive series. */
export type ChartBarMode = "grouped" | "stacked";

/** Semantic meaning applied to reference lines and bands. */
export type ChartReferenceIntent =
  | "neutral"
  | "target"
  | "success"
  | "warning"
  | "danger";

/** Semantic threshold on the primary value axis of a normal cartesian chart. */
export interface ChartReferenceLine {
  /** Exact primary-axis value at which the threshold is drawn. */
  value: number;
  /** Translated short annotation. */
  label?: string;
  /** Semantic styling intent for the threshold. */
  intent?: ChartReferenceIntent;
}

/** Semantic highlighted range on the primary value axis of a normal cartesian chart. */
export interface ChartReferenceBand {
  /** Inclusive lower edge of the highlighted range. */
  from: number;
  /** Inclusive upper edge of the highlighted range. */
  to: number;
  /** Translated short annotation. */
  label?: string;
  /** Semantic styling intent for the highlighted range. */
  intent?: ChartReferenceIntent;
}

/** ComboChart threshold that can target either value axis. */
export interface ComboChartReferenceLine extends ChartReferenceLine {
  /** Value axis targeted by the threshold. Defaults to the primary axis. */
  axis?: ChartAxisSide;
}

/** ComboChart highlighted range that can target either value axis. */
export interface ComboChartReferenceBand extends ChartReferenceBand {
  /** Value axis targeted by the highlighted range. Defaults to the primary axis. */
  axis?: ChartAxisSide;
}

/** Direct slice-label content used when a composition chart shows labels. */
export type CompositionLabelMode =
  | "none"
  | "category"
  | "value"
  | "percent"
  | "category-and-percent";

/** Optional summary rendered in the centre of a DonutChart. PieChart ignores it. */
export interface DonutCenterSummary {
  /** Primary summary value, for example the total represented by all slices. */
  value: string | number;
  /** Short translated caption displayed beneath the value. */
  label?: string;
  /** Locale-aware formatting for numeric summary values. */
  format?: DataVizValueFormat;
}

/** Shared public props for line, area, column and bar charts. */
export interface CartesianChartCommonProps<T extends ChartRow>
  extends SemanticExtensionProps {
  /** Source rows. Rows without plottable observations are ignored by the renderer. */
  data: readonly T[];
  /** Required accessible chart name. */
  label: string;
  /** Required accessible explanation of what the chart shows. */
  description: string;
  /** X/category dimension. */
  x: ChartDimension<T>;
  /** Optional value-axis configuration. */
  y?: ChartValueAxis;
  /** One or more quantitative series. */
  series: readonly ChartSeries<T>[];
  /** Legend visibility/options. A single-series cartesian legend is hidden by default. */
  legend?: ChartLegend;
  /** Grid-line visibility. Defaults to value-axis lines. */
  gridLines?: ChartGridLines;
  /** Exact primary-axis targets/thresholds. */
  referenceLines?: readonly ChartReferenceLine[];
  /** Subtle semantic primary-axis ranges such as target, SLA or operating bands. */
  referenceBands?: readonly ChartReferenceBand[];
  /** Chart height in CSS pixels. Invalid/extreme values are normalized to 120-1600px. */
  height?: number;
  /** Show the standard loading state instead of mounting the renderer. */
  loading?: boolean;
  /** Translated loading-state message. */
  loadingMessage?: string;
  /** Translated error-state message. When present it takes precedence over loading/data. */
  errorMessage?: string;
  /** Translated empty-state message. */
  emptyMessage?: string;
}

/** Shared public props for PieChart and DonutChart. */
export interface CompositionChartProps<T extends ChartRow>
  extends SemanticExtensionProps {
  /** Source rows used to derive composition slices. */
  data: readonly T[];
  /** Required accessible chart name. */
  label: string;
  /** Required accessible explanation of what the composition shows. */
  description: string;
  /** Source field used for slice names. */
  categoryField: FieldOf<T>;
  /** Numeric source field used for slice magnitude. */
  valueField: NumericFieldOf<T>;
  /** Optional source field containing semantic tones for individual slices. */
  toneField?: FieldOf<T>;
  /** Locale-aware value/tooltip formatting. */
  valueFormat?: DataVizValueFormat;
  /** Legend visibility/options. */
  legend?: ChartLegend;
  /** Direct slice-label mode. Defaults to none when a legend is present. */
  labels?: CompositionLabelMode;
  /** Chart height in CSS pixels. Invalid/extreme values are normalized to 120-1600px. */
  height?: number;
  /** Show the standard loading state instead of mounting the renderer. */
  loading?: boolean;
  /** Translated loading-state message. */
  loadingMessage?: string;
  /** Translated error-state message. When present it takes precedence over loading/data. */
  errorMessage?: string;
  /** Translated empty-state message. */
  emptyMessage?: string;
}
