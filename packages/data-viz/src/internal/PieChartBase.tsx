import * as React from "react";
import "./styles";
import { useUiI18n } from "@plugmatica/ui-kit";
import { formatDataVizValue } from "../format";
import type { CompiledExtensionCarrier } from "@plugmatica/ui-kit/semantic";
import type {
  ChartRow,
  CompositionChartProps,
  DonutCenterSummary,
} from "../types";
import { ChartState } from "./ChartState";
import {
  CompositionLegend,
  shouldUseExternalCompositionLegend,
} from "./CompositionLegend";
import { hasPlottableCompositionData } from "./data";
import { EChart } from "./EChart";
import { DEFAULT_CHART_HEIGHT, normalizedChartHeight } from "./layout";
import { pieOption } from "./options";
import { DataVizSemanticFrame } from "./SemanticFrame";
import { useDataVizSemanticSurface } from "./semantic";

export type PieChartBaseProps<T extends ChartRow> = CompositionChartProps<T> & {
  center?: DonutCenterSummary;
};

export function PieChartBase<T extends ChartRow>(
  forwardedProps: PieChartBaseProps<T> & { donut: boolean },
) {
  const resolved = forwardedProps as PieChartBaseProps<T> & {
    donut: boolean;
  } & CompiledExtensionCarrier;
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    donut,
    ...props
  } = resolved;
  const scope = useDataVizSemanticSurface(
    resolved,
    "chart",
    donut ? "DonutChart" : "PieChart",
  );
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
  const height = normalizedChartHeight(props.height, DEFAULT_CHART_HEIGHT);
  const externalLegend = shouldUseExternalCompositionLegend(props.legend)
    ? props.legend
    : null;
  const option = React.useCallback(
    (element: HTMLElement) =>
      pieOption(element, {
        ...props,
        categoryField: props.categoryField,
        valueField: props.valueField,
        legend: externalLegend ? false : props.legend,
        donut,
        locale,
      }),
    [donut, externalLegend, props, locale],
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
  } else if (!hasPlottableCompositionData(props.data, props.valueField)) {
    content = (
      <ChartState
        role="status"
        variant="empty"
        message={props.emptyMessage ?? t("dataViz.noData")}
        height={height}
      />
    );
  } else {
    const chart = (
      <div className="pm-data-viz-composition-chart-frame">
        <EChart
          label={props.label}
          description={props.description}
          height={height}
          option={option}
        />
        {donut && props.center ? (
          <div className="pm-data-viz-donut-center" role="note">
            <span className="pm-data-viz-donut-center-value">
              {formatDataVizValue(
                props.center.value,
                props.center.format,
                locale,
              )}
            </span>
            {props.center.label ? (
              <span className="pm-data-viz-donut-center-label">
                {props.center.label}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    );

    content = externalLegend ? (
      <div className="pm-data-viz-composition-viewport">
        <div
          className="pm-data-viz-composition-layout"
          data-position={externalLegend.position ?? "right"}
        >
          <div className="pm-data-viz-composition-chart">{chart}</div>
          <CompositionLegend
            data={props.data}
            categoryField={props.categoryField}
            valueField={props.valueField}
            toneField={props.toneField}
            valueFormat={props.valueFormat}
            legend={externalLegend}
          />
        </div>
      </div>
    ) : (
      chart
    );
  }

  return (
    <DataVizSemanticFrame scope={scope} payload={payload}>
      {content}
    </DataVizSemanticFrame>
  );
}
