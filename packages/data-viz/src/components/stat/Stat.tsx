import * as React from "react";
import "../../internal/styles";
import { cn, useUiI18n } from "@plugmatica/ui-kit";
import type {
  CompiledExtensionCarrier,
  SemanticExtensionProps,
} from "@plugmatica/ui-kit/semantic";
import { formatDataVizValue } from "../../format";
import type { DataVizTone, DataVizValueFormat } from "../../types";
import { DataVizSemanticFrame } from "../../internal/SemanticFrame";
import { useDataVizSemanticSurface } from "../../internal/semantic";
import { normalizedSparklineHeight } from "../../internal/layout";
import {
  Sparkline,
  type SparklineSize,
  type SparklineVariant,
} from "../sparkline/Sparkline";

/** Supported visual density for a Stat metric. */
export type StatSize = "sm" | "md" | "lg";
/** Surface treatment for a Stat metric. */
export type StatVariant = "plain" | "panel" | "soft";
/** Visual direction used by an optional Stat comparison. */
export type StatTrendDirection = "up" | "down" | "flat";
/** Placement of the optional Stat icon relative to metric content. */
export type StatIconLayout = "inline" | "leading";
/** Vertical alignment for a leading Stat icon. */
export type StatIconAlign = "top" | "center";
/** Primary value compaction policy for a Stat metric. */
export type StatValueDisplay = "auto" | "full" | "compact";

const STAT_AUTO_COMPACT_THRESHOLD = 100_000;
const STAT_COMPACT_SIGNIFICANT_DIGITS = 4;

/** Optional comparison/change displayed beside a Stat value. */
export interface StatTrend {
  /** Comparison value or already-formatted comparison text. */
  value: string | number;
  /** Locale-aware formatting for a numeric comparison value. */
  format?: DataVizValueFormat;
  /** Visual direction of the change. Kept separate from semantic tone. */
  direction?: StatTrendDirection;
  /**
   * Semantic meaning of the change. Direction is deliberately not mapped to
   * success/danger because an increase can be good or bad depending on the KPI.
   */
  tone?: DataVizTone;
  /** Short translated context such as "vs target" or "this week". */
  label?: string;
}

/** Compact semantic state displayed in the Stat header. */
export interface StatStatus {
  /** Short translated status text, for example "On track". */
  label: string;
  /** Semantic meaning of the status indicator. */
  tone?: DataVizTone;
}

/** Optional bounded progress indicator rendered with a Stat. */
export interface StatProgress {
  /** Current value. Values outside the range are visually clamped. */
  value: number;
  /** Upper bound. Defaults to 100. */
  max?: number;
  /** Optional text displayed above the progress track. */
  label?: string;
  /** Semantic meaning of the progress indicator. */
  tone?: DataVizTone;
  /** Display the normalized percentage next to the label. Defaults to true. */
  showValue?: boolean;
}

/** A compact, ordered series embedded in a Stat. */
export interface StatSparkline {
  /** Ordered observations; null/non-finite values create gaps in the series. */
  values: readonly (number | null)[];
  /** Translated accessible name of the trend chart. */
  label: string;
  description?: string;
  variant?: SparklineVariant;
  /** Bridge missing observations without treating them as zero. Defaults to false. */
  connectMissing?: boolean;
  /** Below the metric details (default), or beside the primary value. */
  placement?: "below" | "inline";
  /** Defaults to sm for inline placement and md for below. */
  size?: SparklineSize;
  tone?: DataVizTone;
  baseline?: number;
  showEndPoint?: boolean;
  /** Height in CSS pixels, using Sparkline's normalized bounds. */
  height?: number;
}

/** A named drill-down action for a KPI card. */
export interface StatAction {
  /** Visible, translated action label; also the native button's accessible name. */
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

/** Public props for a Plugmatica KPI/metric summary. */
export interface StatProps
  extends SemanticExtensionProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Optional visual anchor. Prefer a small semantic icon rather than decoration. */
  icon?: React.ReactNode;
  /**
   * `inline` keeps the icon beside the label. `leading` promotes it to a larger
   * scan anchor beside the complete metric body for dashboard summary cards.
   */
  iconLayout?: StatIconLayout;
  /**
   * Vertical alignment for a `leading` icon. Ignored by the default `inline`
   * layout. `top` aligns the icon with the start of the metric body while
   * `center` vertically centres it beside the complete metric body.
   */
  iconAlign?: StatIconAlign;
  /** Short metric name, for example "On-time" or "Active customers". */
  label: string;
  /** Primary KPI value. */
  value: string | number;
  /** Locale-aware formatting for a numeric KPI value. */
  format?: DataVizValueFormat;
  /**
   * Primary-value compaction policy. `auto` (default) keeps smaller values exact
   * and compacts eligible numeric/currency values from 100,000 upwards using up
   * to four significant digits. `full` disables Stat compaction; `compact`
   * forces it. Explicit `format.notation` remains authoritative while
   * `valueDisplay` is left as `auto`.
   */
  valueDisplay?: StatValueDisplay;
  /** Short explanation of what the value represents. */
  supportingText?: string;
  /** Optional comparison/change rendered as compact KPI context. */
  trend?: StatTrend;
  /** Optional compact semantic state, for example "On track" or "At risk". */
  status?: StatStatus;
  /** Secondary contextual content such as a target, sample window or update time. */
  meta?: React.ReactNode;
  /** Optional bounded progress/target indicator. */
  progress?: StatProgress;
  /** Optional compact history, rendered using the public Sparkline implementation. */
  sparkline?: StatSparkline;
  /** Optional content separated from the metric body. */
  footer?: React.ReactNode;
  /** Makes the card surface and a visible native action button activate the same drill-down. */
  action?: StatAction;
  /** Semantic accent. It must describe meaning, not arbitrary presentation colour. */
  tone?: DataVizTone;
  /** Visual density of the metric. Defaults to `md`. */
  size?: StatSize;
  /** Surface treatment of the metric. Defaults to `plain`. */
  variant?: StatVariant;
  /**
   * Adds a short semantic accent rule to panel/soft variants. Keep this deliberate:
   * it is emphasis, not a default decoration for every KPI.
   */
  accent?: boolean;
  /** Preserve the metric footprint while its value is being resolved. */
  loading?: boolean;
}

function formatHasNotation(
  format: DataVizValueFormat | undefined,
): format is Extract<
  DataVizValueFormat,
  { type: "number" | "integer" | "currency" }
> {
  return (
    format?.type === "number" ||
    format?.type === "integer" ||
    format?.type === "currency"
  );
}

function canCompactStatValue(format: DataVizValueFormat | undefined): boolean {
  return format == null || formatHasNotation(format);
}

function formatCompactNumber(
  formatter: Intl.NumberFormat,
  value: number,
): string {
  return formatter
    .formatToParts(value)
    .map((part) =>
      part.type === "compact" && /^[kmbt]$/.test(part.value)
        ? part.value.toUpperCase()
        : part.value,
    )
    .join("");
}

function formatStatCompactValue(
  value: number,
  format: DataVizValueFormat | undefined,
  locale: string | undefined,
): string {
  const options: Intl.NumberFormatOptions = {
    notation: "compact",
    maximumSignificantDigits: STAT_COMPACT_SIGNIFICANT_DIGITS,
  };

  if (format?.type === "currency") {
    options.style = "currency";
    options.currency = format.currency;
  }

  try {
    return formatCompactNumber(new Intl.NumberFormat(locale, options), value);
  } catch {
    try {
      return formatCompactNumber(
        new Intl.NumberFormat(undefined, options),
        value,
      );
    } catch {
      return formatCompactNumber(
        new Intl.NumberFormat(undefined, {
          notation: "compact",
          maximumSignificantDigits: STAT_COMPACT_SIGNIFICANT_DIGITS,
        }),
        value,
      );
    }
  }
}

function fullStatFormat(
  format: DataVizValueFormat | undefined,
): DataVizValueFormat | undefined {
  if (!formatHasNotation(format)) return format;
  return { ...format, notation: "standard" };
}

function resolveStatValuePresentation(
  value: string | number,
  format: DataVizValueFormat | undefined,
  valueDisplay: StatValueDisplay,
): {
  displayFormat: DataVizValueFormat | undefined;
  fullFormat: DataVizValueFormat | undefined;
  useStatCompactFormat: boolean;
} {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !canCompactStatValue(format)
  ) {
    return {
      displayFormat: format,
      fullFormat: format,
      useStatCompactFormat: false,
    };
  }

  const explicitNotation = formatHasNotation(format)
    ? format.notation
    : undefined;
  const fullFormat = fullStatFormat(format);

  if (valueDisplay === "full") {
    return {
      displayFormat: fullFormat,
      fullFormat,
      useStatCompactFormat: false,
    };
  }

  if (valueDisplay === "compact") {
    return {
      displayFormat: format,
      fullFormat,
      useStatCompactFormat: true,
    };
  }

  if (explicitNotation != null) {
    return {
      displayFormat: format,
      fullFormat,
      useStatCompactFormat: false,
    };
  }

  return {
    displayFormat: format,
    fullFormat,
    useStatCompactFormat: Math.abs(value) >= STAT_AUTO_COMPACT_THRESHOLD,
  };
}

function trendGlyph(direction: StatTrendDirection | undefined): string {
  switch (direction) {
    case "up":
      return "↑";
    case "down":
      return "↓";
    case "flat":
      return "→";
    default:
      return "";
  }
}

function resolvedProgress(progress: StatProgress): {
  max: number;
  value: number;
  percent: number;
} {
  const max =
    Number.isFinite(progress.max) && (progress.max ?? 0) > 0
      ? progress.max!
      : 100;
  const value = Number.isFinite(progress.value)
    ? Math.max(0, Math.min(max, progress.value))
    : 0;
  return { max, value, percent: (value / max) * 100 };
}

/** Render bounded progress without rounding nonzero work to 0% or incomplete work to 100%. */
function progressPercentageLabel(
  percent: number,
  locale: string | undefined,
): string {
  const rounded = Math.round(percent);
  if (percent > 0 && rounded === 0) {
    if (percent < 0.1) return `<${new Intl.NumberFormat(locale).format(0.1)}%`;
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(percent)}%`;
  }
  if (percent < 100 && rounded === 100) {
    if (percent > 99.9)
      return `>${new Intl.NumberFormat(locale).format(99.9)}%`;
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(percent)}%`;
  }
  return `${new Intl.NumberFormat(locale).format(rounded)}%`;
}

function renderIcon(icon: React.ReactNode): React.ReactNode {
  if (!React.isValidElement(icon) || icon.type !== "svg") return icon;

  const svg = icon as React.ReactElement<React.SVGProps<SVGSVGElement>>;
  return React.cloneElement(svg, {
    focusable: false,
    "aria-hidden": true,
  });
}

function StatSkeleton({ className }: { className: string }) {
  return (
    <span
      className={cn("pm-data-viz-stat-skeleton", className)}
      aria-hidden="true"
    />
  );
}

/** Metric summary component for KPIs, status, trends, and bounded progress. */
export const Stat = React.forwardRef<HTMLDivElement, StatProps>(
  (forwardedProps, ref) => {
    const resolved = forwardedProps as StatProps & CompiledExtensionCarrier;
    const {
      __pmExtension: _compiled,
      extension: _extension,
      instanceKey: _instanceKey,
      extensionContext: _extensionContext,
      icon,
      iconLayout = "inline",
      iconAlign = "top",
      label,
      value,
      format,
      valueDisplay = "auto",
      supportingText,
      trend,
      status,
      meta,
      progress,
      sparkline,
      footer,
      action,
      tone = "primary",
      size = "md",
      variant = "plain",
      accent = false,
      loading = false,
      className,
      ...htmlProps
    } = resolved;
    const { locale } = useUiI18n();
    const glyph = trendGlyph(trend?.direction);
    const valuePresentation = resolveStatValuePresentation(
      value,
      format,
      valueDisplay,
    );
    const formattedValue =
      valuePresentation.useStatCompactFormat && typeof value === "number"
        ? formatStatCompactValue(value, format, locale)
        : formatDataVizValue(value, valuePresentation.displayFormat, locale);
    const fullFormattedValue = formatDataVizValue(
      value,
      valuePresentation.fullFormat,
      locale,
    );
    const valueIsCompacted = formattedValue !== fullFormattedValue;
    const hasDetails = supportingText != null || meta != null;
    const sparklineData = React.useMemo(
      () => sparkline?.values.map((value, index) => ({ index, value })) ?? [],
      [sparkline?.values],
    );
    const sparklinePlacement = sparkline?.placement ?? "below";
    const sparklineSize =
      sparkline?.size ?? (sparklinePlacement === "inline" ? "sm" : "md");
    const valueContent = loading ? (
      <StatSkeleton className="pm-data-viz-stat-skeleton-value" />
    ) : (
      <div className="pm-data-viz-stat-value" title={fullFormattedValue}>
        {valueIsCompacted ? (
          <>
            <span className="pm-data-viz-stat-value-display" aria-hidden="true">
              {formattedValue}
            </span>
            <span className="pm-data-viz-stat-value-accessible">
              {fullFormattedValue}
            </span>
          </>
        ) : (
          formattedValue
        )}
      </div>
    );
    const trendContent =
      loading && trend ? (
        <StatSkeleton className="pm-data-viz-stat-skeleton-trend" />
      ) : !loading && trend ? (
        <div
          className="pm-data-viz-stat-trend"
          data-tone={trend.tone ?? "neutral"}
          data-direction={trend.direction ?? "flat"}
        >
          {glyph ? (
            <span className="pm-data-viz-stat-trend-glyph" aria-hidden="true">
              {glyph}
            </span>
          ) : null}
          <span className="pm-data-viz-stat-trend-value">
            {formatDataVizValue(trend.value, trend.format, locale)}
          </span>
          {trend.label ? (
            <span className="pm-data-viz-stat-trend-label">{trend.label}</span>
          ) : null}
        </div>
      ) : null;
    // Embedded compact indicators use a slightly taller plot than standalone sm.
    const sparklineHeight =
      sparkline?.height ??
      (sparklinePlacement === "inline" && sparklineSize === "sm"
        ? 28
        : undefined);
    const sparklineContent = sparkline ? (
      <div
        className="pm-data-viz-stat-sparkline"
        data-placement={sparklinePlacement}
      >
        {loading ? (
          <div
            style={{
              height: normalizedSparklineHeight(sparklineHeight, sparklineSize),
            }}
            aria-hidden="true"
          >
            <StatSkeleton className="pm-data-viz-stat-skeleton-sparkline" />
          </div>
        ) : (
          <Sparkline
            data={sparklineData}
            xField="index"
            yField="value"
            label={sparkline.label}
            description={sparkline.description}
            variant={sparkline.variant}
            size={sparklineSize}
            connectMissing={sparkline.connectMissing}
            tone={sparkline.tone ?? tone}
            baseline={sparkline.baseline}
            height={sparklineHeight}
            showEndPoint={
              sparkline.showEndPoint ?? sparklinePlacement !== "inline"
            }
          />
        )}
      </div>
    ) : null;
    const canActivate = Boolean(action && !action.disabled && !loading);
    const handleCardClick = (event: React.MouseEvent<HTMLDivElement>) => {
      htmlProps.onClick?.(event);
      if (
        !canActivate ||
        event.defaultPrevented ||
        !(event.target instanceof Element)
      )
        return;
      // The card is not a button wrapping other interactive content. Keep
      // footer/meta links, controls and selection independent of the drill-down.
      const interactive = event.target.closest(
        "a,button,input,select,textarea,label,summary,audio[controls],video[controls]," +
          "[contenteditable]:not([contenteditable='false']),[tabindex]," +
          "[role='button'],[role='link'],[role='menuitem'],[role='checkbox'],[role='switch']," +
          "[role='radio'],[role='tab'],[role='combobox'],[role='option'],[role='slider']",
      );
      if (event.target.closest('[data-slot="stat"]') !== event.currentTarget)
        return;
      if (
        interactive &&
        interactive !== event.currentTarget &&
        event.currentTarget.contains(interactive)
      )
        return;
      if (!event.currentTarget.contains(event.target)) return;
      const selection = event.currentTarget.ownerDocument.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        selection.anchorNode &&
        event.currentTarget.contains(selection.anchorNode)
      )
        return;
      action?.onSelect();
    };
    const progressState = progress ? resolvedProgress(progress) : null;
    const scope = useDataVizSemanticSurface(resolved, "metric", "Stat");
    const payload = React.useMemo(
      () => ({
        label,
        value,
        instanceKey: resolved.instanceKey,
        context: resolved.extensionContext,
      }),
      [label, resolved.extensionContext, resolved.instanceKey, value],
    );

    return (
      <DataVizSemanticFrame scope={scope} payload={payload}>
        <div
          ref={ref}
          data-slot="stat"
          data-tone={tone}
          data-size={size}
          data-variant={variant}
          data-accent={accent ? "true" : "false"}
          data-loading={loading ? "true" : "false"}
          data-value-display={valueDisplay}
          data-value-compacted={!loading && valueIsCompacted ? "true" : "false"}
          data-has-icon={icon ? "true" : "false"}
          data-icon-layout={iconLayout}
          data-icon-align={iconLayout === "leading" ? iconAlign : undefined}
          className={cn("pm-data-viz-stat", className)}
          {...htmlProps}
          data-actionable={canActivate ? "true" : undefined}
          onClick={action ? handleCardClick : htmlProps.onClick}
          aria-busy={loading ? true : htmlProps["aria-busy"]}
        >
          <div className="pm-data-viz-stat-content">
            {icon && iconLayout === "leading" ? (
              <span
                className="pm-data-viz-stat-icon pm-data-viz-stat-icon-leading"
                aria-hidden="true"
              >
                {renderIcon(icon)}
              </span>
            ) : null}
            <div className="pm-data-viz-stat-main">
              <div className="pm-data-viz-stat-header">
                <div className="pm-data-viz-stat-heading">
                  {icon && iconLayout === "inline" ? (
                    <span className="pm-data-viz-stat-icon" aria-hidden="true">
                      {renderIcon(icon)}
                    </span>
                  ) : null}
                  <span className="pm-data-viz-stat-label" title={label}>
                    {label}
                  </span>
                </div>

                {loading && status ? (
                  <StatSkeleton className="pm-data-viz-stat-skeleton-status" />
                ) : !loading && status ? (
                  <span
                    className="pm-data-viz-stat-status"
                    data-tone={status.tone ?? "neutral"}
                  >
                    <span
                      className="pm-data-viz-stat-status-dot"
                      aria-hidden="true"
                    />
                    <span className="pm-data-viz-stat-status-label">
                      {status.label}
                    </span>
                  </span>
                ) : null}
              </div>

              <div className="pm-data-viz-stat-value-row">
                {sparkline && sparklinePlacement === "inline" ? (
                  <div className="pm-data-viz-stat-value-with-sparkline">
                    <div className="pm-data-viz-stat-inline-metric">
                      {valueContent}
                      {trendContent}
                    </div>
                    {sparklineContent}
                  </div>
                ) : (
                  <>
                    {valueContent}
                    {trendContent}
                  </>
                )}
              </div>

              {loading && hasDetails ? (
                <div className="pm-data-viz-stat-details" aria-hidden="true">
                  <StatSkeleton className="pm-data-viz-stat-skeleton-detail" />
                </div>
              ) : !loading && hasDetails ? (
                <div className="pm-data-viz-stat-details">
                  {supportingText ? (
                    <span className="pm-data-viz-stat-supporting">
                      {supportingText}
                    </span>
                  ) : null}
                  {supportingText && meta ? (
                    <span
                      className="pm-data-viz-stat-detail-separator"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                  ) : null}
                  {meta ? (
                    <span className="pm-data-viz-stat-meta">{meta}</span>
                  ) : null}
                </div>
              ) : null}

              {progress ? (
                <div
                  className="pm-data-viz-stat-progress"
                  data-tone={progress.tone ?? tone}
                >
                  {loading ? (
                    <>
                      <StatSkeleton className="pm-data-viz-stat-skeleton-progress-label" />
                      <StatSkeleton className="pm-data-viz-stat-skeleton-progress" />
                    </>
                  ) : (
                    <>
                      {progress.label || progress.showValue !== false ? (
                        <div className="pm-data-viz-stat-progress-meta">
                          {progress.label ? (
                            <span>{progress.label}</span>
                          ) : (
                            <span />
                          )}
                          {progress.showValue === false ? null : (
                            <span>
                              {progressPercentageLabel(
                                progressState!.percent,
                                locale,
                              )}
                            </span>
                          )}
                        </div>
                      ) : null}
                      <div
                        className="pm-data-viz-stat-progress-track"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={progressState!.max}
                        aria-valuenow={progressState!.value}
                        aria-label={progress.label ?? label}
                      >
                        <span
                          className="pm-data-viz-stat-progress-value"
                          style={{ width: `${progressState!.percent}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              ) : null}

              {sparklinePlacement === "below" ? sparklineContent : null}
            </div>
          </div>

          {footer != null || action ? (
            <div className="pm-data-viz-stat-footer">
              {loading ? (
                <>
                  {footer != null ? (
                    <StatSkeleton className="pm-data-viz-stat-skeleton-footer" />
                  ) : null}
                  {action ? (
                    <StatSkeleton className="pm-data-viz-stat-skeleton-action" />
                  ) : null}
                </>
              ) : (
                <>
                  {footer != null ? (
                    <div className="pm-data-viz-stat-footer-content">
                      {footer}
                    </div>
                  ) : null}
                  {action ? (
                    <button
                      type="button"
                      className="pm-data-viz-stat-action"
                      disabled={action.disabled}
                      onClick={action.onSelect}
                    >
                      {action.label}
                    </button>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </div>
      </DataVizSemanticFrame>
    );
  },
);
Stat.displayName = "Stat";
