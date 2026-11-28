import { describe, expect, it } from "vitest";
import { hasPlottableCartesianData, hasPlottableCompositionData } from "./data";

describe("plottable data guards", () => {
  it("treats rows with no finite series observations as empty", () => {
    const data = [
      { period: "A", value: Number.NaN as number },
      { period: "B", value: Number.POSITIVE_INFINITY as number },
    ];
    expect(
      hasPlottableCartesianData(data, { field: "period" }, [
        { field: "value", label: "Value" },
      ]),
    ).toBe(false);
  });

  it("requires a valid numeric/time X value when the scale is continuous", () => {
    const numeric = [{ x: Number.NaN as number, value: 10 }];
    expect(
      hasPlottableCartesianData(numeric, { field: "x", scale: "number" }, [
        { field: "value", label: "Value" },
      ]),
    ).toBe(false);

    const temporal = [{ at: "2026-09-12T09:30", value: 10 }];
    expect(
      hasPlottableCartesianData(temporal, { field: "at", scale: "time" }, [
        { field: "value", label: "Value" },
      ]),
    ).toBe(false);
  });

  it("treats zero-only composition data as empty but accepts a positive slice", () => {
    expect(
      hasPlottableCompositionData(
        [
          { name: "A", value: 0 },
          { name: "B", value: -2 },
        ],
        "value",
      ),
    ).toBe(false);
    expect(
      hasPlottableCompositionData(
        [
          { name: "A", value: 0 },
          { name: "B", value: 2 },
        ],
        "value",
      ),
    ).toBe(true);
  });
});
