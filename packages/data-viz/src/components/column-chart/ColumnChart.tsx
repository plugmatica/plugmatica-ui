import type {
  CartesianChartCommonProps,
  ChartBarMode,
  ChartRow,
} from "../../types";
import { CartesianChart } from "../../internal/CartesianChart";

/** Public props for a vertical categorical column chart. */
export type ColumnChartProps<T extends ChartRow> =
  CartesianChartCommonProps<T> & {
    /** Group series side-by-side (default) or stack them into category totals. */
    mode?: ChartBarMode;
  };

/**
 * Renders quantitative series as vertical columns.
 *
 * @param props - Column chart data, axes, series, grouping/stacking, and semantic extension settings.
 * @returns The semantic ColumnChart surface.
 */
export function ColumnChart<T extends ChartRow>(props: ColumnChartProps<T>) {
  return <CartesianChart {...props} kind="column" />;
}
