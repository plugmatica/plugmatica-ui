import { BarChart, LineChart, PieChart, ScatterChart } from "echarts/charts";
import {
  AriaComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
} from "echarts/components";
import { init, use } from "echarts/core";
import { LegacyGridContainLabel } from "echarts/features";
import { CanvasRenderer } from "echarts/renderers";

use([
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  AriaComponent,
  LegacyGridContainLabel,
  CanvasRenderer,
]);

export type InternalChartInstance = {
  setOption(value: unknown, options?: unknown): void;
  resize(): void;
  dispose(): void;
};

export function initInternalChart(element: HTMLElement): InternalChartInstance {
  return init(element, undefined, { renderer: "canvas" });
}
