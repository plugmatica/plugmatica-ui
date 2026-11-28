import type { ChartRow, CompositionChartProps } from "../../types";
import { PieChartBase } from "../../internal/PieChartBase";
/** Public props for a part-to-whole pie visualization. */
export type PieChartProps<T extends ChartRow> = CompositionChartProps<T>;
/**
 * Renders a part-to-whole composition as a pie chart.
 *
 * @param props - Composition data, labels, legend, states, and semantic extension settings.
 * @returns The semantic PieChart surface.
 */
export function PieChart<T extends ChartRow>(props: PieChartProps<T>) {
  return <PieChartBase {...props} donut={false} />;
}
