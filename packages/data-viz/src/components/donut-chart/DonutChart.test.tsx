import { render } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { DonutChart } from "./DonutChart";

vi.mock("../../internal/EChart", () => ({
  EChart: ({ label }: { label: string }) => (
    <div data-testid="chart">{label}</div>
  ),
}));

describe("DonutChart", () => {
  it("renders an optional formatted centre summary", () => {
    const { container } = render(
      <DonutChart
        data={[
          { status: "Healthy", count: 9 },
          { status: "Degraded", count: 2 },
        ]}
        categoryField="status"
        valueField="count"
        label="Plugin health"
        description="Health distribution"
        center={{ value: 11, label: "Total", format: { type: "integer" } }}
        legend={{ position: "right", values: "value" }}
      />,
    );

    const centre = container.querySelector(".pm-data-viz-donut-center");
    expect(centre).not.toBeNull();
    expect(centre?.textContent).toContain("11");
    expect(centre?.textContent).toContain("Total");
    expect(centre?.getAttribute("role")).toBe("note");
    expect(centre?.getAttribute("aria-hidden")).toBeNull();
  });
});
