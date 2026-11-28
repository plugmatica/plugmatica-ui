import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "./Sparkline";

const data = [
  { at: "2026-09-01", value: 10 },
  { at: "2026-09-02", value: 14 },
  { at: "2026-09-03", value: 12 },
];

describe("Sparkline", () => {
  it("renders an accessibility-labelled native SVG trend", () => {
    const view = render(
      <Sparkline
        data={data}
        label="Orders"
        description="Three day trend"
        xField="at"
        yField="value"
      />,
    );

    expect(
      view.getByRole("img", { name: "Orders. Three day trend" }),
    ).toBeTruthy();
    expect(
      view.container.querySelectorAll(".pm-data-viz-sparkline-line"),
    ).toHaveLength(1);
    const endPoint = view.container.querySelector<HTMLElement>(
      ".pm-data-viz-sparkline-end",
    );
    expect(endPoint).toBeTruthy();
    expect(endPoint?.tagName).toBe("SPAN");
    expect(endPoint?.style.left).toBe("97.5%");
    expect(endPoint?.style.top).toBe("50%");
    expect(
      view.container.querySelector("svg .pm-data-viz-sparkline-end"),
    ).toBeNull();
  });

  it("preserves missing-value gaps and renders an optional baseline", () => {
    const gapped = [
      { x: 1, value: 10 as number | null },
      { x: 2, value: null },
      { x: 3, value: 14 },
    ];
    const view = render(
      <Sparkline
        data={gapped}
        label="Service"
        xField="x"
        yField="value"
        baseline={12}
        variant="area"
      />,
    );

    expect(
      view.container.querySelectorAll(".pm-data-viz-sparkline-line"),
    ).toHaveLength(2);
    expect(
      view.container.querySelector(".pm-data-viz-sparkline-baseline"),
    ).toBeTruthy();
    expect(
      view.container.querySelectorAll(".pm-data-viz-sparkline-area"),
    ).toHaveLength(2);
  });
  it("preserves a large numeric input series without exceeding the JS call argument limit", () => {
    const many = Array.from({ length: 150_000 }, (_, t) => ({ t, value: t % 11 }));
    const view = render(<Sparkline data={many} label="Large series" xField="t" yField="value" />);
    const line = view.container.querySelector(".pm-data-viz-sparkline-line");
    expect(line?.getAttribute("d")).toMatch(/^M /);
    view.unmount();
  });

  it("keeps empty Y observations disconnected while retaining a final endpoint", () => {
    const observations = [
      { hour: 0, value: 1 as number | null },
      { hour: 2, value: null },
      { hour: 4, value: 2 },
    ];
    const view = render(<Sparkline data={observations} label="Partial trend" xField="hour" yField="value" />);
    expect(view.container.querySelectorAll(".pm-data-viz-sparkline-line")).toHaveLength(2);
    expect(view.container.querySelector(".pm-data-viz-sparkline-end")).toBeTruthy();
  });

});
