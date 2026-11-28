import type {
  CartesianChartCommonProps,
  ChartBarMode,
  ChartRow,
} from "../../types";
import { CartesianChart } from "../../internal/CartesianChart";

/** Public props for a horizontal categorical bar chart. */
export type BarChartProps<T extends ChartRow> = CartesianChartCommonProps<T> & {
  /** Group series side-by-side (default) or stack them into category totals. */
  mode?: ChartBarMode;
};

/**
 * Renders quantitative series as horizontal bars.
 *
 * @param props - Bar chart data, axes, series, grouping/stacking, and semantic extension settings.
 * @returns The semantic BarChart surface.
 */
export function BarChart<T extends ChartRow>(props: BarChartProps<T>) {
  return <CartesianChart {...props} kind="bar" />;
}
