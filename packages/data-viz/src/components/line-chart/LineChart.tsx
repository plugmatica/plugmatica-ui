import type { CartesianChartCommonProps, ChartRow } from "../../types";
import { CartesianChart } from "../../internal/CartesianChart";

/** Public props for an ordered cartesian line chart. */
export type LineChartProps<T extends ChartRow> =
  CartesianChartCommonProps<T> & {
    /** Draw a continuous line across null/missing values instead of leaving a gap. */
    connectMissing?: boolean;
  };

/**
 * Renders one or more quantitative series as lines.
 *
 * @param props - Line chart data, axes, series, gap handling, and semantic extension settings.
 * @returns The semantic LineChart surface.
 */
export function LineChart<T extends ChartRow>(props: LineChartProps<T>) {
  return <CartesianChart {...props} kind="line" />;
}
