import type { InternalChartInstance } from "./engine";

type InternalEngineModule = {
  initInternalChart(element: HTMLElement): InternalChartInstance;
};

/**
 * Keep the heavy ECharts implementation behind one lazy-loading seam.
 *
 * EChart imports this loader statically, while the actual engine remains a
 * dynamic import. Besides preserving the runtime split, this gives tests a
 * stable module boundary to mock without relying on interception of a dynamic
 * import target.
 */
export function loadInternalChartEngine(): Promise<InternalEngineModule> {
  return import("./engine");
}
