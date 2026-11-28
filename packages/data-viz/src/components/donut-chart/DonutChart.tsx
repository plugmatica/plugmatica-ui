import type {
  ChartRow,
  CompositionChartProps,
  DonutCenterSummary,
} from "../../types";
import { PieChartBase } from "../../internal/PieChartBase";
/** Public props for a part-to-whole donut visualization. */
export type DonutChartProps<T extends ChartRow> = CompositionChartProps<T> & {
  /** Optional formatted summary rendered in the donut hole. */
  center?: DonutCenterSummary;
};
/**
 * Renders a part-to-whole composition as a donut with an optional centre summary.
 *
 * @param props - Composition data, labels, legend, centre summary, and semantic extension settings.
 * @returns The semantic DonutChart surface.
 */
export function DonutChart<T extends ChartRow>(props: DonutChartProps<T>) {
  return <PieChartBase {...props} donut={true} />;
}
