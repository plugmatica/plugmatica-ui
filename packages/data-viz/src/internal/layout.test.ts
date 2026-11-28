import { describe, expect, it } from "vitest";
import {
  DEFAULT_CHART_HEIGHT,
  normalizedChartHeight,
  normalizedSparklineHeight,
} from "./layout";

describe("compact chart layout", () => {
  it("uses one default height across all chart families", () => {
    expect(DEFAULT_CHART_HEIGHT).toBe(224);
    expect(normalizedChartHeight(undefined, DEFAULT_CHART_HEIGHT)).toBe(224);
    expect(normalizedChartHeight(320, DEFAULT_CHART_HEIGHT)).toBe(320);
  });

  it("keeps an efficient sparkline and preserves explicit heights", () => {
    expect(normalizedSparklineHeight(undefined)).toBe(32);
    expect(normalizedSparklineHeight(64)).toBe(64);
    expect(normalizedSparklineHeight(5)).toBe(24);
  });
});
