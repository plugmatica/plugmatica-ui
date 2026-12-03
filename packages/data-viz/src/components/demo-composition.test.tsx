import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BarChartDemo from "./bar-chart/demo/basic";
import AreaChartStatesDemo from "./area-chart/demo/states";
import MissingSparklineDemo from "./sparkline/demo/missing-observations";
import StatProgressPrecisionDemo from "./stat/demo/progress-precision";

// Exercise the actual public composition and controls without initializing
// ECharts/canvas in jsdom. The engine's behavior has separate package tests.
vi.mock("../internal/EChart", () => ({
  EChart: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));
afterEach(cleanup);

describe("Data Viz canonical demo compositions", () => {
  it("toggles chart ranking with a public Checkbox", () => {
    render(<BarChartDemo />);
    expect(screen.getByRole("status").textContent).toContain(
      "North Coast Foods",
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Highest volume first" }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Regional Wholesale",
    );
  });

  it("switches chart lifecycle states using public buttons", () => {
    render(<AreaChartStatesDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Error" }));
    expect(screen.getByRole("alert").textContent).toContain(
      "Telemetry service unavailable",
    );
    fireEvent.click(screen.getByRole("button", { name: "Ready" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(
      screen.getByRole("img", { name: "Energy consumption" }),
    ).not.toBeNull();
  });

  it("distinguishes a missing sparkline observation from a real zero", () => {
    render(<MissingSparklineDemo />);
    expect(screen.getByRole("status").textContent).toContain(
      "zero is not inferred",
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Connect missing readings" }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "no measurement is invented",
    );
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "Replace missing reading with a real zero",
      }),
    );
    expect(screen.getByRole("status").textContent).toContain("observed zero");
  });

  it("retains partial-progress precision through the public slider and buttons", () => {
    render(<StatProgressPrecisionDemo />);
    const slider = screen.getByRole("slider", {
      name: "Completion (0 to 100)",
    });
    const expectProgress = (value: string) => {
      expect(slider.getAttribute("aria-valuenow")).toBe(value);
      expect(
        screen
          .getByRole("progressbar", { name: "Completed work" })
          .getAttribute("aria-valuenow"),
      ).toBe(value);
    };
    expectProgress("0.4");
    fireEvent.click(
      screen.getByRole("button", { name: "99.8% (not complete)" }),
    );
    expectProgress("99.8");
    expect(screen.getByRole("status").textContent).toContain("99.8%");
    fireEvent.keyDown(slider, { key: "End" });
    expectProgress("100");
  });
});
