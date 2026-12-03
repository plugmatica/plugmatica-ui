import { cleanup, render, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AreaChart,
  BarChart,
  ColumnChart,
  ComboChart,
  DonutChart,
  LineChart,
  PieChart,
  ScatterChart,
  Sparkline,
  Stat,
} from "../index";

const engineMocks = vi.hoisted(() => {
  const setOption = vi.fn();
  const resize = vi.fn();
  const dispose = vi.fn();
  const initInternalChart = vi.fn(() => ({ setOption, resize, dispose }));
  const loadInternalChartEngine = vi.fn(async () => ({ initInternalChart }));

  return {
    setOption,
    resize,
    dispose,
    initInternalChart,
    loadInternalChartEngine,
  };
});

const {
  setOption,
  resize,
  dispose,
  initInternalChart,
  loadInternalChartEngine,
} = engineMocks;

vi.mock("../internal/engine-loader", () => ({
  loadInternalChartEngine: engineMocks.loadInternalChartEngine,
}));

type Row = {
  period: string;
  amount: number;
  target: number;
  category: string;
  x: number;
};

const data: Row[] = [
  { period: "Jan", amount: 10, target: 12, category: "Open", x: 1 },
  { period: "Feb", amount: 18, target: 16, category: "Closed", x: 2 },
];
const emptyData: Row[] = [];

class TestResizeObserver {
  static instances: TestResizeObserver[] = [];
  readonly observe = vi.fn();
  readonly disconnect = vi.fn();
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    TestResizeObserver.instances.push(this);
  }

  trigger() {
    this.callback([], this as unknown as ResizeObserver);
  }
}

function chartProps(label: string) {
  return {
    label,
    description: `${label} description`,
    data,
    x: { field: "period" as const },
    series: [{ field: "amount" as const, label: "Amount" }],
    height: 220,
  };
}

beforeEach(() => {
  setOption.mockClear();
  resize.mockClear();
  dispose.mockClear();
  initInternalChart.mockReset();
  initInternalChart.mockImplementation(() => ({ setOption, resize, dispose }));
  loadInternalChartEngine.mockClear();
  TestResizeObserver.instances = [];
  vi.stubGlobal("ResizeObserver", TestResizeObserver);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Data Viz beta component contract", () => {
  it("mounts every chart type through the private engine and exposes stable accessibility labels", async () => {
    const view = render(
      <div>
        <LineChart {...chartProps("Line")} />
        <AreaChart {...chartProps("Area")} />
        <ColumnChart {...chartProps("Column")} />
        <BarChart {...chartProps("Bar")} />
        <ScatterChart
          label="Scatter"
          description="Scatter description"
          data={data}
          x={{ field: "x", scale: "number" }}
          series={[{ field: "amount", label: "Amount" }]}
          height={220}
        />
        <ComboChart
          label="Combo"
          description="Combo description"
          data={data}
          x={{ field: "period" }}
          series={[
            { field: "amount", label: "Actual", type: "column" },
            { field: "target", label: "Target", type: "line" },
          ]}
          height={220}
        />
        <PieChart
          label="Pie"
          description="Pie description"
          data={data}
          categoryField="category"
          valueField="amount"
          height={220}
        />
        <DonutChart
          label="Donut"
          description="Donut description"
          data={data}
          categoryField="category"
          valueField="amount"
          height={220}
        />
        <Sparkline
          label="Sparkline"
          description="Sparkline description"
          data={data}
          xField="period"
          yField="amount"
        />
      </div>,
    );

    await waitFor(() => expect(initInternalChart).toHaveBeenCalledTimes(8));
    await waitFor(() => expect(setOption).toHaveBeenCalledTimes(8));

    for (const label of [
      "Line",
      "Area",
      "Column",
      "Bar",
      "Scatter",
      "Combo",
      "Pie",
      "Donut",
    ]) {
      expect(
        view.getByRole("img", { name: `${label}. ${label} description` }),
      ).toBeTruthy();
    }

    expect(
      view.getByRole("img", { name: "Sparkline. Sparkline description" }),
    ).toBeTruthy();

    expect(
      setOption.mock.calls.every(
        (call: unknown[]) =>
          (call[1] as { notMerge?: boolean })?.notMerge === true,
      ),
    ).toBe(true);
  });

  it("renders side composition values in a stable DOM legend", async () => {
    const view = render(
      <DonutChart
        label="Health"
        description="Plugin health"
        data={[
          { category: "Healthy", amount: 16 },
          { category: "Attention", amount: 2 },
        ]}
        categoryField="category"
        valueField="amount"
        valueFormat={{ type: "integer" }}
        legend={{ position: "right", values: "value" }}
        height={220}
      />,
    );

    await waitFor(() => expect(initInternalChart).toHaveBeenCalledTimes(1));
    expect(view.getByText("Healthy")).toBeTruthy();
    expect(view.getByText("16")).toBeTruthy();
    expect(view.getByText("Attention")).toBeTruthy();
    expect(view.getByText("2")).toBeTruthy();
  });

  it("preserves translated empty, loading, and caller-owned failure states for LineChart", () => {
    const view = render(
      <LineChart
        {...chartProps("Customers")}
        data={emptyData}
        emptyMessage="No customer history yet."
      />,
    );
    expect(view.getByRole("status").textContent).toBe(
      "No customer history yet.",
    );

    view.rerender(
      <LineChart
        {...chartProps("Customers")}
        data={emptyData}
        loading
        loadingMessage="Refreshing…"
      />,
    );
    expect(view.getByRole("status").textContent).toBe("Refreshing…");

    view.rerender(
      <LineChart
        {...chartProps("Customers")}
        errorMessage="Report unavailable."
      />,
    );
    expect(view.getByRole("alert").textContent).toBe("Report unavailable.");
  });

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
  });

  it("keeps Stat native and formats values without initializing the chart engine", () => {
    const view = render(
      <Stat
        label="Revenue"
        value={12345.5}
        format={{ type: "currency", currency: "GBP", maximumFractionDigits: 2 }}
        supportingText="Current period"
      />,
    );

    expect(view.getByText("Revenue")).toBeTruthy();
    expect(view.getByText("£12,345.50")).toBeTruthy();
    expect(view.getByText("Current period")).toBeTruthy();
    expect(initInternalChart).not.toHaveBeenCalled();
  });

  it("updates options on rerender without disposing or reinitializing the engine", async () => {
    const view = render(<LineChart {...chartProps("Stable")} />);
    await waitFor(() => expect(initInternalChart).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(setOption).toHaveBeenCalledTimes(1));

    view.rerender(
      <LineChart
        {...chartProps("Stable")}
        y={{ min: 0, max: 24, format: { type: "integer" } }}
      />,
    );

    await waitFor(() => expect(setOption.mock.calls.length).toBeGreaterThan(1));
    expect(initInternalChart).toHaveBeenCalledTimes(1);
    expect(dispose).not.toHaveBeenCalled();
  });

  it("resizes through ResizeObserver and disposes the engine on unmount", async () => {
    const view = render(<LineChart {...chartProps("Resize")} />);
    await waitFor(() => expect(initInternalChart).toHaveBeenCalledTimes(1));
    expect(TestResizeObserver.instances).toHaveLength(1);

    const chart = view.getByRole("img", { name: /Resize/ });
    Object.defineProperty(chart, "clientWidth", {
      configurable: true,
      value: 640,
    });

    // Multiple observer deliveries in the same frame are coalesced. The
    // actual ECharts layout write happens on the next animation frame.
    TestResizeObserver.instances[0]!.trigger();
    TestResizeObserver.instances[0]!.trigger();
    await waitFor(() => expect(resize).toHaveBeenCalledTimes(1));

    view.unmount();
    expect(TestResizeObserver.instances[0]!.disconnect).toHaveBeenCalledTimes(
      1,
    );
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it("reports a platform-owned unavailable state when engine initialization fails", async () => {
    initInternalChart.mockImplementationOnce(() => {
      throw new Error("engine failed");
    });

    const view = render(<LineChart {...chartProps("Failure")} />);
    await waitFor(() =>
      expect(view.getByRole("alert").textContent).toBe(
        "Visualization unavailable.",
      ),
    );
  });

  it("does not initialize ECharts when rows contain no plottable observations", () => {
    const line = render(
      <LineChart
        label="No observations"
        description="Rows exist but values are invalid"
        data={[
          { period: "Jan", amount: Number.NaN, target: 0, category: "A", x: 1 },
        ]}
        x={{ field: "period" }}
        series={[{ field: "amount", label: "Amount" }]}
      />,
    );
    expect(line.getByRole("status")).toBeTruthy();
    expect(initInternalChart).not.toHaveBeenCalled();
    line.unmount();

    const pie = render(
      <PieChart
        label="Zero composition"
        description="Every category is zero"
        data={[{ period: "Jan", amount: 0, target: 0, category: "A", x: 1 }]}
        categoryField="category"
        valueField="amount"
      />,
    );
    expect(pie.getByRole("status")).toBeTruthy();
    expect(initInternalChart).not.toHaveBeenCalled();
  });

  it("does not initialize ECharts for empty data", () => {
    const view = render(
      <PieChart
        label="Empty"
        description="No categories"
        data={[] as Row[]}
        categoryField="category"
        valueField="amount"
      />,
    );

    expect(view.getByRole("status").textContent).toBe(
      "There is no data to visualize.",
    );
    expect(initInternalChart).not.toHaveBeenCalled();
  });
});
