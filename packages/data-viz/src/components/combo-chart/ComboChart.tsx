import * as React from "react";
import "../../internal/styles";
import { useUiI18n } from "@plugmatica/ui-kit";
import type {
  CompiledExtensionCarrier,
  SemanticExtensionProps,
} from "@plugmatica/ui-kit/semantic";
import type {
  ChartBarMode,
  ChartDimension,
  ChartGridLines,
  ChartLegend,
  ChartRow,
  ChartValueAxis,
  ComboChartReferenceBand,
  ComboChartReferenceLine,
  ComboChartSeries,
} from "../../types";
import { ChartState } from "../../internal/ChartState";
import { hasPlottableComboData } from "../../internal/data";
import { EChart } from "../../internal/EChart";
import {
  DEFAULT_CHART_HEIGHT,
  normalizedChartHeight,
} from "../../internal/layout";
import { comboOption } from "../../internal/options";
import { DataVizSemanticFrame } from "../../internal/SemanticFrame";
import { useDataVizSemanticSurface } from "../../internal/semantic";

/** Public props for a combined line/column chart with optional dual value axes. */
export interface ComboChartProps<
  T extends ChartRow,
> extends SemanticExtensionProps {
  /** Source rows shared by every combo series. */
  data: readonly T[];
  /** Required accessible chart name. */
  label: string;
  /** Required accessible explanation of what the chart shows. */
  description: string;
  /** Shared X dimension for every combo series. */
  x: ChartDimension<T>;
  /** Primary value axis. */
  y?: ChartValueAxis;
  /** Optional second value axis for a genuinely different unit. */
  secondaryY?: ChartValueAxis;
  /** Line/column series. */
  series: readonly ComboChartSeries<T>[];
  /** Grouped by default; stack only additive column series on the same axis. */
  columnMode?: ChartBarMode;
  /** Legend visibility/options. */
  legend?: ChartLegend;
  /** Grid-line visibility. Defaults to value-axis lines. */
  gridLines?: ChartGridLines;
  /** Thresholds may explicitly target primary or secondary value axes. */
  referenceLines?: readonly ComboChartReferenceLine[];
  /** Semantic ranges may explicitly target primary or secondary value axes. */
  referenceBands?: readonly ComboChartReferenceBand[];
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

/**
 * Renders line and column series against one shared X dimension.
 *
 * @param forwardedProps - Combo chart data, axes, series, states, and semantic extension identity.
 * @returns The semantic ComboChart surface and its current chart/state content.
 */
export function ComboChart<T extends ChartRow>(
  forwardedProps: ComboChartProps<T>,
) {
  const resolved = forwardedProps as ComboChartProps<T> &
    CompiledExtensionCarrier;
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    ...props
  } = resolved;
  const scope = useDataVizSemanticSurface(resolved, "chart", "ComboChart");
  const payload = React.useMemo(
    () => ({
      label: props.label,
      description: props.description,
      instanceKey: resolved.instanceKey,
      context: resolved.extensionContext,
    }),
    [
      props.description,
      props.label,
      resolved.extensionContext,
      resolved.instanceKey,
    ],
  );
  const { locale, t } = useUiI18n();
  const height = normalizedChartHeight(
    props.height,
    DEFAULT_CHART_HEIGHT,
  );
  const option = React.useCallback(
    (element: HTMLElement) => comboOption(element, { ...props, locale }),
    [props, locale],
  );

  let content: React.ReactNode;
  if (props.errorMessage) {
    content = (
      <ChartState
        role="alert"
        variant="error"
        message={props.errorMessage}
        height={height}
      />
    );
  } else if (props.loading) {
    content = (
      <ChartState
        role="status"
        variant="loading"
        message={props.loadingMessage ?? t("dataViz.loading")}
        height={height}
      />
    );
  } else if (!hasPlottableComboData(props.data, props.x, props.series)) {
    content = (
      <ChartState
        role="status"
        variant="empty"
        message={props.emptyMessage ?? t("dataViz.noData")}
        height={height}
      />
    );
  } else {
    content = (
      <EChart
        label={props.label}
        description={props.description}
        height={height}
        option={option}
      />
    );
  }

  return (
    <DataVizSemanticFrame scope={scope} payload={payload}>
      {content}
    </DataVizSemanticFrame>
  );
}
