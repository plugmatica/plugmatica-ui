import type {
  CartesianChartCommonProps,
  ChartRow,
  NumericChartDimension,
} from "../../types";
import { CartesianChart } from "../../internal/CartesianChart";

/** Public props for a two-dimensional numeric scatter plot. */
export type ScatterChartProps<T extends ChartRow> = Omit<
  CartesianChartCommonProps<T>,
  "x"
> & {
  /** Scatter plots require a continuous numeric X dimension. */
  x: NumericChartDimension<T>;
};

/**
 * Renders relationships between numeric X and Y observations.
 *
 * @param props - Scatter data, numeric axes, series, and semantic extension settings.
 * @returns The semantic ScatterChart surface.
 */
export function ScatterChart<T extends ChartRow>(props: ScatterChartProps<T>) {
  return <CartesianChart {...props} kind="scatter" />;
}
