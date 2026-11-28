import * as React from "react";
import { useUiI18n } from "@plugmatica/ui-kit";
import { formatDataVizValue } from "../format";
import { compositionSlices } from "./data";
import type {
  ChartLegendOptions,
  ChartRow,
  DataVizValueFormat,
} from "../types";

export function shouldUseExternalCompositionLegend(
  legend: boolean | ChartLegendOptions | undefined,
): legend is ChartLegendOptions {
  if (typeof legend !== "object" || legend.interactive === true) return false;
  const position = legend.position ?? "bottom";
  return (
    (position === "left" || position === "right") &&
    legend.values != null &&
    legend.values !== "none"
  );
}

export function CompositionLegend<T extends ChartRow>({
  data,
  categoryField,
  valueField,
  toneField,
  valueFormat,
  legend,
}: {
  data: readonly T[];
  categoryField: string;
  valueField: string;
  toneField?: string;
  valueFormat?: DataVizValueFormat;
  legend: ChartLegendOptions;
}) {
  const { locale } = useUiI18n();
  const slices = React.useMemo(
    () => compositionSlices(data, categoryField, valueField, toneField),
    [data, categoryField, valueField, toneField],
  );
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <div
      className="pm-data-viz-composition-legend"
      data-position={legend.position ?? "bottom"}
      role="list"
    >
      {slices.map((slice) => {
        const label = slice.name;
        const value = slice.value;
        const rendered =
          legend.values === "percent"
            ? formatDataVizValue(
                total > 0 ? (value / total) * 100 : 0,
                {
                  type: "percent",
                  input: "percent",
                  maximumFractionDigits: 0,
                },
                locale,
              )
            : formatDataVizValue(value, valueFormat, locale);

        return (
          <div
            className="pm-data-viz-composition-legend-item"
            role="listitem"
            key={label}
          >
            <span
              className="pm-data-viz-composition-legend-swatch"
              data-tone={slice.tone}
              aria-hidden="true"
            />
            <span
              className="pm-data-viz-composition-legend-label"
              title={label}
            >
              {label}
            </span>
            <span className="pm-data-viz-composition-legend-value">
              {rendered}
            </span>
          </div>
        );
      })}
    </div>
  );
}
