import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScatterChart } from "./ScatterChart";

type Row = { x: number | null; value: number | null };

describe("ScatterChart", () => {
  it("shows an empty state when every numeric pair is incomplete", () => {
    const data: Row[] = [
      { x: 1, value: null },
      { x: null, value: 2 },
    ];
    const view = render(
      <ScatterChart<Row>
        label="Incomplete"
        description="Numeric points with missing coordinates"
        data={data}
        x={{ field: "x", scale: "number" }}
        series={[{ field: "value", label: "Value" }]}
        emptyMessage="Nothing drawable"
      />,
    );
    expect(view.getByRole("status").textContent).toContain("Nothing drawable");
  });
});
