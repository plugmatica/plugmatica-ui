import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "@plugmatica/ui-kit/host";
import { render, waitFor } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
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

type Row = {
  period: string;
  amount: number;
  target: number;
  category: string;
  x: number;
};

const empty: Row[] = [];

function cartesianProps(label: string) {
  return {
    label,
    description: `${label} description`,
    data: empty,
    x: { field: "period" as const },
    series: [{ field: "amount" as const, label: "Amount" }],
  };
}

describe("Data Viz semantic extension contract", () => {
  it("registers every public visualization through the standard chart/metric surfaces", async () => {
    const registered: Array<{
      surface: string;
      surfaceKey: string;
      component: string;
    }> = [];
    const renderedPoints = vi.fn();
    const runtime: UiExtensionRuntime = {
      registerSurface: (descriptor) => {
        registered.push({
          surface: descriptor.surface,
          surfaceKey: descriptor.surfaceKey,
          component: descriptor.component,
        });
      },
      renderUi: ({ point }) => {
        renderedPoints(point);
        return <span data-extension-context={point}>{point}</span>;
      },
      resolveUi: async () => [],
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    const view = render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <div>
          <LineChart extension="viz.line" {...cartesianProps("Line")} />
          <AreaChart extension="viz.area" {...cartesianProps("Area")} />
          <ColumnChart extension="viz.column" {...cartesianProps("Column")} />
          <BarChart extension="viz.bar" {...cartesianProps("Bar")} />
          <ScatterChart
            extension="viz.scatter"
            label="Scatter"
            description="Scatter description"
            data={empty}
            x={{ field: "x", scale: "number" }}
            series={[{ field: "amount", label: "Amount" }]}
          />
          <ComboChart
            extension="viz.combo"
            label="Combo"
            description="Combo description"
            data={empty}
            x={{ field: "period" }}
            series={[
              { field: "amount", label: "Actual", type: "column" },
              { field: "target", label: "Target", type: "line" },
            ]}
          />
          <PieChart
            extension="viz.pie"
            label="Pie"
            description="Pie description"
            data={empty}
            categoryField="category"
            valueField="amount"
          />
          <DonutChart
            extension="viz.donut"
            label="Donut"
            description="Donut description"
            data={empty}
            categoryField="category"
            valueField="amount"
          />
          <Sparkline
            extension="viz.sparkline"
            instanceKey="customer-42"
            extensionContext={{ customerId: "customer-42" }}
            label="Sparkline"
            data={empty}
            xField="period"
            yField="amount"
          />
          <Stat extension="viz.total" label="Total" value={0} />
        </div>
      </UiExtensionRuntimeProvider>,
    );

    await waitFor(() => expect(registered).toHaveLength(10));

    expect(registered).toEqual(
      expect.arrayContaining([
        { surface: "chart", surfaceKey: "viz.line", component: "LineChart" },
        { surface: "chart", surfaceKey: "viz.area", component: "AreaChart" },
        {
          surface: "chart",
          surfaceKey: "viz.column",
          component: "ColumnChart",
        },
        { surface: "chart", surfaceKey: "viz.bar", component: "BarChart" },
        {
          surface: "chart",
          surfaceKey: "viz.scatter",
          component: "ScatterChart",
        },
        { surface: "chart", surfaceKey: "viz.combo", component: "ComboChart" },
        { surface: "chart", surfaceKey: "viz.pie", component: "PieChart" },
        { surface: "chart", surfaceKey: "viz.donut", component: "DonutChart" },
        {
          surface: "chart",
          surfaceKey: "viz.sparkline",
          component: "Sparkline",
        },
        { surface: "metric", surfaceKey: "viz.total", component: "Stat" },
      ]),
    );

    expect(
      view.container.querySelectorAll('[data-pm-extension-surface="chart"]'),
    ).toHaveLength(9);
    expect(
      view.container.querySelectorAll('[data-pm-extension-surface="metric"]'),
    ).toHaveLength(1);
    expect(
      view.container
        .querySelector('[data-pm-extension-key="viz.sparkline"]')
        ?.getAttribute("data-pm-extension-instance-key"),
    ).toBe("customer-42");

    // These values remain observable even on a chart's empty-state path.
    const line = view.container.querySelector(
      '[data-pm-extension-key="viz.line"]',
    );
    expect(line?.getAttribute("data-pm-extension-component")).toBe("LineChart");
    expect(line?.querySelector('[role="status"]')).toBeTruthy();
    expect(renderedPoints).toHaveBeenCalledWith("before");
    expect(renderedPoints).toHaveBeenCalledWith("after");

    expect(view.container.querySelector("[extension]")).toBeNull();
    expect(view.container.querySelector("[instanceKey]")).toBeNull();
    expect(view.container.querySelector("[extensionContext]")).toBeNull();
    expect(renderedPoints).toHaveBeenCalled();
  });
});
