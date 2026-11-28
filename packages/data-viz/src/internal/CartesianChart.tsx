import * as React from "react";
import "./styles";
import { useUiI18n } from "@plugmatica/ui-kit";
import type { CompiledExtensionCarrier } from "@plugmatica/ui-kit/semantic";
import type {
  CartesianChartCommonProps,
  ChartBarMode,
  ChartRow,
} from "../types";
import { ChartState } from "./ChartState";
import { hasPlottableCartesianData } from "./data";
import { EChart } from "./EChart";
import {
  DEFAULT_CHART_HEIGHT,
  normalizedChartHeight,
} from "./layout";
import { cartesianOption } from "./options";
import { DataVizSemanticFrame } from "./SemanticFrame";
import { useDataVizSemanticSurface } from "./semantic";

export interface CartesianChartProps<
  T extends ChartRow,
> extends CartesianChartCommonProps<T> {
  /** Internal specialization used only by BarChart/ColumnChart. */
  mode?: ChartBarMode;
  /** Internal specialization used only by AreaChart. */
  stackedArea?: boolean;
  /** Internal specialization used only by LineChart/AreaChart. */
  connectMissing?: boolean;
}

type CartesianKind = "line" | "area" | "column" | "bar" | "scatter";

function componentName(kind: CartesianKind): string {
  switch (kind) {
    case "line":
      return "LineChart";
    case "area":
      return "AreaChart";
    case "column":
      return "ColumnChart";
    case "bar":
      return "BarChart";
    case "scatter":
      return "ScatterChart";
  }
}

export function CartesianChart<T extends ChartRow>(
  forwardedProps: CartesianChartProps<T> & { kind: CartesianKind },
) {
  const resolved = forwardedProps as CartesianChartProps<T> & {
    kind: CartesianKind;
  } & CompiledExtensionCarrier;
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    kind,
    ...props
  } = resolved;
  const scope = useDataVizSemanticSurface(
    resolved,
    "chart",
    componentName(kind),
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
  const option = React.useCallback(
    (element: HTMLElement) =>
      cartesianOption(element, { ...props, kind, locale }),
    [kind, props, locale],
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
  } else if (!hasPlottableCartesianData(props.data, props.x, props.series)) {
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
