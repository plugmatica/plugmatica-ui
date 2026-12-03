import { render } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { PieChart } from "./PieChart";

vi.mock("../../internal/EChart", () => ({
  EChart: ({ label }: { label: string }) => (
    <div data-testid="chart">{label}</div>
  ),
}));

const data = [
  { group: "Online", value: 3 },
  { group: "Store", value: 2 },
  { group: "Online", value: 4 },
  { group: "Missing", value: 0 },
];

describe("PieChart", () => {
  it("shows one external legend item per positive aggregated category", () => {
    const { container, getAllByRole, queryByText } = render(
      <PieChart
        label="Order mix"
        description="Order mix distribution"
        data={data}
        categoryField="group"
        valueField="value"
        legend={{ position: "right", values: "value" }}
      />,
    );
    const viewport = container.querySelector(
      ".pm-data-viz-composition-viewport",
    );
    expect(
      viewport?.querySelector(".pm-data-viz-composition-chart"),
    ).not.toBeNull();
    expect(
      viewport?.querySelector(".pm-data-viz-composition-legend"),
    ).not.toBeNull();
    expect(getAllByRole("listitem")).toHaveLength(2);
    expect(queryByText("Missing")).toBeNull();
  });

  it("uses the accessible empty state for non-positive composition", () => {
    const { getByRole } = render(
      <PieChart
        label="Order mix"
        description="Order mix distribution"
        data={[
          { group: "Unknown", value: 0 },
          { group: "Reversed", value: -4 },
        ]}
        categoryField="group"
        valueField="value"
        emptyMessage="No positive observations."
      />,
    );
    expect(getByRole("status").textContent).toBe("No positive observations.");
  });
});
