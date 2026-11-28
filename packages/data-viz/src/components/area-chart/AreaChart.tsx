import type { CartesianChartCommonProps, ChartRow } from "../../types";
import { CartesianChart } from "../../internal/CartesianChart";

/** Public props for a filled cartesian trend chart. */
export type AreaChartProps<T extends ChartRow> =
  CartesianChartCommonProps<T> & {
    /** Stack multiple area series into a cumulative total. */
    stacked?: boolean;
    /** Draw continuous areas across null/missing values instead of leaving a gap. */
    connectMissing?: boolean;
  };

/**
 * Renders one or more quantitative series as filled areas.
 *
 * @param props - Area chart data, axes, series, stacking, and semantic extension settings.
 * @returns The semantic AreaChart surface.
 */
export function AreaChart<T extends ChartRow>({
  stacked,
  ...props
}: AreaChartProps<T>) {
  return <CartesianChart {...props} stackedArea={stacked} kind="area" />;
}
