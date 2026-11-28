import { describe, expectTypeOf, it } from "vitest";
import type {
  ChartDimension,
  ChartLegend,
  ChartReferenceBand,
  ChartReferenceLine,
  ChartSeries,
  ChartTimeTicks,
  ChartValueAxis,
  ComboChartReferenceBand,
  ComboChartReferenceLine,
  ComboChartSeries,
  NumericChartDimension,
  NumericFieldOf,
} from "./types";

type Row = {
  label: string;
  value: number;
  optionalValue?: number | null;
  mixed: number | string;
  at: string;
};

describe("Data Viz public field types", () => {
  it("restricts quantitative series to numeric fields", () => {
    expectTypeOf<NumericFieldOf<Row>>().toEqualTypeOf<
      "value" | "optionalValue"
    >();
    expectTypeOf<ChartSeries<Row>["field"]>().toEqualTypeOf<
      "value" | "optionalValue"
    >();
  });

  it("keeps axis, legend and reference contracts renderer-independent", () => {
    expectTypeOf<ChartDimension<Row>>().toMatchTypeOf<{
      field: keyof Row;
      label?: string;
    }>();
    expectTypeOf<ChartValueAxis>().toHaveProperty("min");
    expectTypeOf<ChartTimeTicks>().toEqualTypeOf<"auto" | "data" | "scale">();
    expectTypeOf<ChartDimension<Row>["labelRotation"]>().toEqualTypeOf<
      number | undefined
    >();
    expectTypeOf<ChartLegend>().toEqualTypeOf<
      | boolean
      | {
          position?: "top" | "bottom" | "left" | "right";
          values?: "none" | "value" | "percent";
          interactive?: boolean;
        }
    >();
    expectTypeOf<keyof ChartReferenceLine>().toEqualTypeOf<
      "value" | "label" | "intent"
    >();
    expectTypeOf<keyof ChartReferenceBand>().toEqualTypeOf<
      "from" | "to" | "label" | "intent"
    >();
  });

  it("keeps secondary-axis targeting specific to ComboChart references", () => {
    expectTypeOf<ComboChartSeries<Row>["axis"]>().toEqualTypeOf<
      "primary" | "secondary" | undefined
    >();
    expectTypeOf<ComboChartReferenceLine["axis"]>().toEqualTypeOf<
      "primary" | "secondary" | undefined
    >();
    expectTypeOf<ComboChartReferenceBand["axis"]>().toEqualTypeOf<
      "primary" | "secondary" | undefined
    >();
  });

  it("requires ScatterChart dimensions to use numeric fields and a numeric scale", () => {
    expectTypeOf<NumericChartDimension<Row>["field"]>().toEqualTypeOf<
      "value" | "optionalValue"
    >();
    expectTypeOf<
      NumericChartDimension<Row>["scale"]
    >().toEqualTypeOf<"number">();
    expectTypeOf<NumericChartDimension<Row>["min"]>().toEqualTypeOf<
      number | undefined
    >();
  });
});
