import { beforeEach, describe, expect, it, vi } from "vitest";
import { cartesianOption, comboOption, pieOption } from "./options";

type Row = {
  at: string;
  category: string;
  amount: number;
  target: number;
  percentage: number;
  optional?: number | null;
};

const data: Row[] = [
  {
    at: "2026-01-01T00:00:00Z",
    category: "A",
    amount: 10,
    target: 12,
    percentage: 96,
    optional: 10,
  },
  {
    at: "2026-02-01T00:00:00Z",
    category: "B",
    amount: 20,
    target: 18,
    percentage: 98,
    optional: null,
  },
];

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: false })),
  });
});

function element(tokens: Record<string, string> = {}) {
  const target = document.createElement("div");
  for (const [name, value] of Object.entries(tokens)) {
    target.style.setProperty(name, value);
  }
  document.body.append(target);
  return target;
}

describe("cartesianOption", () => {
  it("uses category values separately and exposes both axis titles", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category", scale: "category", label: "Category" },
      y: {
        label: "Amount",
        min: 0,
        max: 25,
        tickCount: 5,
        format: { type: "integer" },
      },
      series: [
        { field: "amount", label: "Amount", format: { type: "integer" } },
      ],
      kind: "line",
      locale: "en-GB",
    }) as any;

    expect(option.xAxis.data).toEqual(["A", "B"]);
    expect(option.xAxis.name).toBe("Category");
    expect(option.yAxis.name).toBe("Amount");
    expect(option.yAxis.nameLocation).toBe("end");
    expect(option.yAxis.nameRotate).toBe(0);
    expect(option.yAxis.axisLine.show).toBe(false);
    expect(option.yAxis.min).toBe(0);
    expect(option.yAxis.max).toBe(25);
    expect(option.yAxis.splitNumber).toBe(5);
    expect(option.yAxis.axisLabel.formatter(20)).toBe("20");
    expect(option.series[0].data).toEqual([10, 20]);
    expect(option.aria).toEqual({ enabled: true, decal: { show: false } });
    expect(option.tooltip.renderMode).toBe("richText");
  });

  it("uses the same CSS-driven type scale for axes, tooltips and legends", () => {
    const option = cartesianOption(
      element({
        "--pm-data-viz-axis-font-size": "12px",
        "--pm-data-viz-legend-font-size": "13px",
        "--pm-data-viz-tooltip-font-size": "14px",
      }),
      {
        data,
        x: { field: "category", scale: "category" },
        series: [{ field: "amount", label: "Amount" }],
        kind: "line",
        legend: true,
        locale: "en-GB",
      },
    ) as any;

    expect(option.xAxis.axisLabel.fontSize).toBe(12);
    expect(option.yAxis.axisLabel.fontSize).toBe(12);
    expect(option.legend.textStyle.fontSize).toBe(13);
    expect(option.tooltip.textStyle.fontSize).toBe(14);
  });

  it("emits x/y pairs for time axes and formats localized time labels", () => {
    const option = cartesianOption(element(), {
      data,
      x: {
        field: "at",
        scale: "time",
        label: "Month",
        dateDisplay: "month-year",
        min: "2026-01-01",
        max: "2026-03-01",
      },
      series: [
        { field: "amount", label: "Amount", format: { type: "integer" } },
      ],
      kind: "line",
      locale: "en-GB",
    }) as any;

    expect(option.xAxis.type).toBe("time");
    expect(option.xAxis.min).toEqual(expect.any(Number));
    expect(option.xAxis.max).toEqual(expect.any(Number));
    // Use a mid-month instant: a host timezone may put midnight UTC in January.
    expect(option.xAxis.axisLabel.formatter("2026-02-15T12:00:00Z")).toMatch(
      /Feb 2026/,
    );
    expect(option.xAxis.axisLabel.rotate).toBe(35);
    expect(option.xAxis.axisLabel.hideOverlap).toBe(true);
    expect(option.xAxis.axisLabel.margin).toBe(10);
    expect(option.xAxis.nameGap).toBe(46);
    expect(option.series[0].data).toEqual([
      [Date.parse(data[0]!.at), 10],
      [Date.parse(data[1]!.at), 20],
    ]);
    expect(
      option.series[0].tooltip.valueFormatter([Date.parse(data[0]!.at), 10]),
    ).toBe("10");
  });

  it("formats numeric X axes independently from Y values", () => {
    const numericData = [
      { minutes: 12, cost: 84 },
      { minutes: 18, cost: 126 },
    ];
    const option = cartesianOption(element(), {
      data: numericData,
      x: {
        field: "minutes",
        scale: "number",
        format: { type: "duration", unit: "minute" },
        min: 0,
        max: 30,
      },
      y: { format: { type: "currency", currency: "GBP" }, min: 0 },
      series: [
        {
          field: "cost",
          label: "Cost",
          format: { type: "currency", currency: "GBP" },
        },
      ],
      kind: "scatter",
      locale: "en-GB",
    }) as any;

    expect(option.xAxis.min).toBe(0);
    expect(option.xAxis.max).toBe(30);
    expect(option.xAxis.axisLabel.formatter(12)).toMatch(/12\s*min/);
    expect(option.yAxis.axisLabel.formatter(84)).toBe("£84.00");
  });

  it("uses one value-formatting path for axes and series tooltips", () => {
    const formattedData = [
      { bucket: "A", amount: 1_240_000 },
      { bucket: "B", amount: 1_480_000 },
    ];
    const format = {
      type: "currency" as const,
      currency: "GBP",
      notation: "compact" as const,
      maximumFractionDigits: 1,
    };
    const option = cartesianOption(element(), {
      data: formattedData,
      x: { field: "bucket" },
      y: { format },
      series: [{ field: "amount", label: "Revenue", format }],
      kind: "line",
      locale: "en-GB",
    }) as any;

    expect(option.yAxis.axisLabel.formatter(1_240_000)).toBe(
      option.series[0].tooltip.valueFormatter(1_240_000),
    );
  });

  it("stacks column series only when explicitly requested", () => {
    const grouped = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Amount" },
        { field: "target", label: "Target" },
      ],
      kind: "column",
    }) as any;
    const stacked = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Amount" },
        { field: "target", label: "Target" },
      ],
      kind: "column",
      mode: "stacked",
    }) as any;

    expect(grouped.series[0].stack).toBeUndefined();
    expect(stacked.series[0].stack).toBe("bar-total");
    expect(stacked.series[1].stack).toBe("bar-total");
  });

  it("supports stacked areas and explicit missing-value connection", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "optional", label: "Optional" }],
      kind: "area",
      stackedArea: true,
      connectMissing: true,
    }) as any;

    expect(option.series[0].stack).toBe("area-total");
    expect(option.series[0].connectNulls).toBe(true);
    expect(option.series[0].data).toEqual([10, null]);
  });

  it("creates platform-owned reference lines with semantic intents", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      y: { min: 0, max: 25 },
      series: [{ field: "amount", label: "Amount" }],
      kind: "column",
      referenceLines: [
        { value: 15, label: "Target", intent: "target" },
        { value: 22, label: "Warning", intent: "warning" },
      ],
    }) as any;

    expect(option.series[0].markLine.silent).toBe(true);
    expect(option.series[0].markLine.data).toHaveLength(2);
    expect(option.series[0].markLine.data[0].yAxis).toBe(15);
    expect(option.series[0].markLine.data[0].label.formatter).toBe("Target");
    expect(option.series[0].markLine.data[0].label.borderColor).toMatch(
      /^rgba/,
    );
  });

  it("hides single-series cartesian legends unless explicitly requested", () => {
    const automatic = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "bar",
    }) as any;
    const explicit = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "bar",
      legend: true,
    }) as any;

    expect(automatic.legend).toBeUndefined();
    expect(automatic.grid.top).toBe(24);
    expect(explicit.legend).toBeTruthy();
    expect(explicit.legend.selectedMode).toBe(false);
    expect(explicit.grid.top).toBe(44);
  });

  it("supports legend placement, non-interactive legends and grid density", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "line",
      legend: { position: "bottom", interactive: false },
      gridLines: "both",
    }) as any;

    expect(option.legend.bottom).toBe(0);
    expect(option.legend.selectedMode).toBe(false);
    expect(option.xAxis.splitLine.show).toBe(true);
    expect(option.yAxis.splitLine.show).toBe(true);
  });

  it("keeps legends explanatory by default and enables pointer toggling only when requested", () => {
    const explanatory = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Amount" },
        { field: "target", label: "Target" },
      ],
      kind: "line",
      legend: true,
    }) as any;
    const interactive = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Amount" },
        { field: "target", label: "Target" },
      ],
      kind: "line",
      legend: { interactive: true },
    }) as any;

    expect(explanatory.legend.selectedMode).toBe(false);
    expect(interactive.legend.selectedMode).toBe(true);
  });

  it("uses stable symbol and line-style differentiation for multiple line series", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Actual" },
        { field: "target", label: "Forecast" },
      ],
      kind: "line",
    }) as any;

    expect(option.series[0].symbol).toBe("circle");
    expect(option.series[0].symbolSize).toBe(5.5);
    expect(option.series[0].lineStyle.type).toBe("solid");
    expect(option.series[0].lineStyle.width).toBe(2.5);
    expect(option.series[1].symbol).toBe("diamond");
    expect(option.series[1].lineStyle.type).toBe("dashed");
  });

  it("uses item focus for bars without allowing blurred items to disappear", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "column",
    }) as any;

    expect(option.series[0].emphasis).toEqual({
      focus: "self",
      blurScope: "coordinateSystem",
      itemStyle: { opacity: 1 },
    });
    expect(option.series[0].blur).toEqual({ itemStyle: { opacity: 0.34 } });
    expect(option.series[0].barMaxWidth).toBe(36);
    expect(option.series[0].itemStyle.borderRadius).toEqual([4, 4, 0, 0]);
  });

  it("keeps area geometry stable while applying explicit focus and blur opacity", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "area",
    }) as any;

    expect(option.series[0].areaStyle).toEqual({ opacity: 0.11 });
    expect(option.series[0].lineStyle.width).toBe(2.25);
    expect(option.series[0].symbol).toBe("circle");
    expect(option.series[0].emphasis).toMatchObject({
      focus: "series",
      blurScope: "coordinateSystem",
      areaStyle: { opacity: 0.2 },
    });
    expect(option.series[0].blur).toMatchObject({
      lineStyle: { opacity: 0.3 },
      areaStyle: { opacity: 0.05 },
    });
  });

  it("raises grid and area contrast on dark surfaces while keeping light defaults restrained", () => {
    const dark = cartesianOption(
      element({
        "--pm-background": "222 47% 7%",
        "--pm-border": "217 33% 18%",
      }),
      {
        data,
        x: { field: "category" },
        series: [
          { field: "amount", label: "Actual" },
          { field: "target", label: "Forecast" },
        ],
        kind: "area",
        gridLines: "both",
      },
    ) as any;

    expect(dark.xAxis.splitLine.lineStyle.opacity).toBe(0.56);
    expect(dark.yAxis.splitLine.lineStyle.opacity).toBe(0.76);
    expect(dark.series[0].areaStyle.opacity).toBe(0.11);
    expect(dark.series[0].lineStyle.opacity).toBe(1);
  });

  it("uses stronger scatter markers and a clear hover-size change", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "amount", scale: "number" },
      series: [{ field: "target", label: "Target" }],
      kind: "scatter",
    }) as any;

    expect(option.series[0].symbolSize).toBe(11);
    expect(option.series[0].itemStyle.opacity).toBe(0.96);
    expect(option.series[0].itemStyle.borderWidth).toBe(2);
    expect(option.series[0].emphasis.scale).toBe(1.35);
    expect(option.series[0].blur.itemStyle.opacity).toBe(0.22);
  });

  it("disables motion when the operating system requests reduced motion", () => {
    (window.matchMedia as any).mockReturnValue({ matches: true });
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "column",
    }) as any;
    expect(option.animation).toBe(false);
  });

  it("supports semantic reference bands without exposing renderer options", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      y: { min: 0, max: 25 },
      series: [{ field: "amount", label: "Amount" }],
      kind: "line",
      referenceBands: [
        { from: 15, to: 22, label: "Operating range", intent: "success" },
      ],
    }) as any;

    expect(option.series[0].markArea.silent).toBe(true);
    expect(option.series[0].markArea.data[0][0].yAxis).toBe(15);
    expect(option.series[0].markArea.data[0][1].yAxis).toBe(22);
    expect(option.series[0].markArea.data[0][0].label.formatter).toBe(
      "Operating range",
    );
    expect(option.series[0].markArea.data[0][0].itemStyle.color).toMatch(
      /^rgba/,
    );
    expect(option.series[0].markArea.data[0][0].itemStyle.borderColor).toMatch(
      /^rgba/,
    );
    expect(option.series[0].markArea.data[0][0].itemStyle.borderWidth).toBe(1);
    expect(option.series[0].markArea.data[0][0].label.position).toBe(
      "insideTopLeft",
    );
  });
});

describe("DV-CORE-03 robust option construction", () => {
  it("does not advertise a missing numeric observation as zero in tooltips", () => {
    const option = cartesianOption(element(), {
      data: [
        { category: "A", output: null },
        { category: "B", output: 12 },
      ],
      x: { field: "category" },
      series: [{ field: "output", label: "Output" }],
      kind: "area",
    }) as any;
    expect(option.series[0].tooltip.valueFormatter(null)).toBe("—");
    expect(option.series[0].tooltip.valueFormatter("")).toBe("—");
    expect(option.series[0].tooltip.valueFormatter("   ")).toBe("—");
    expect(option.series[0].tooltip.valueFormatter(0)).toBe("0");
    expect(option.series[0].data).toEqual([null, 12]);
  });

  it("uses a safe loop when formatting a long continuous time axis", () => {
    const many = Array.from({ length: 140_000 }, (_, index) => ({
      timestamp: Date.UTC(2023, 0, 1) + index * 60_000,
      amount: index % 20,
    }));
    const option = cartesianOption(element(), {
      data: many,
      x: { field: "timestamp", scale: "time", timeTicks: "scale" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "line",
    }) as any;
    expect(option.xAxis.type).toBe("time");
    expect(option.series[0].data).toHaveLength(many.length);
  });

  it("anchors stacked cumulative area plots at zero unless explicitly opted out", () => {
    const config = {
      data,
      x: { field: "category" as const },
      series: [{ field: "amount" as const, label: "Amount" }],
      kind: "area" as const,
      stackedArea: true,
    };
    const area = cartesianOption(element(), config) as any;
    const optedOut = cartesianOption(element(), {
      ...config,
      y: { includeZero: false },
    }) as any;
    expect(area.yAxis.scale).toBe(false);
    expect(optedOut.yAxis.scale).toBe(true);
  });
});

describe("Category bars and columns", () => {
  it("shows the first source row at the top of a horizontal ranking", () => {
    const bar = cartesianOption(element(), {
      data: [
        { team: "First", total: 25 },
        { team: "Second", total: 13 },
      ],
      x: { field: "team" },
      series: [{ field: "total", label: "Total" }],
      kind: "bar",
    }) as any;
    const column = cartesianOption(element(), {
      data: [
        { team: "First", total: 25 },
        { team: "Second", total: 13 },
      ],
      x: { field: "team" },
      series: [{ field: "total", label: "Total" }],
      kind: "column",
    }) as any;
    expect(bar.yAxis.inverse).toBe(true);
    expect(bar.yAxis.data).toEqual(["First", "Second"]);
    expect(column.xAxis.inverse).toBeUndefined();
  });

  it("rounds exposed negative caps without changing positive bars or stacked data", () => {
    const config = {
      data: [
        { site: "Good", variance: 7 },
        { site: "Bad", variance: -3 },
      ],
      x: { field: "site" as const },
      series: [{ field: "variance" as const, label: "Variance" }],
    };
    const bar = cartesianOption(element(), { ...config, kind: "bar" }) as any;
    const column = cartesianOption(element(), {
      ...config,
      kind: "column",
    }) as any;
    const stacked = cartesianOption(element(), {
      ...config,
      kind: "column",
      mode: "stacked",
    }) as any;
    expect(bar.series[0].data[0]).toBe(7);
    expect(bar.series[0].data[1]).toMatchObject({
      value: -3,
      itemStyle: { borderRadius: [4, 0, 0, 4] },
    });
    expect(column.series[0].data[1]).toMatchObject({
      value: -3,
      itemStyle: { borderRadius: [0, 0, 4, 4] },
    });
    expect(stacked.series[0].data).toEqual([7, -3]);
  });

  it("inherits value-axis formatting for a series tooltip while honoring its explicit override", () => {
    const config = {
      data: [{ site: "A", total: 42 }],
      x: { field: "site" as const },
      y: { format: { type: "percent" as const, input: "percent" as const } },
      kind: "bar" as const,
    };
    const inherited = cartesianOption(element(), {
      ...config,
      series: [{ field: "total", label: "Total" }],
    }) as any;
    const overridden = cartesianOption(element(), {
      ...config,
      series: [
        {
          field: "total",
          label: "Total",
          format: { type: "integer" } as const,
        },
      ],
    }) as any;
    expect(inherited.series[0].tooltip.valueFormatter(42)).toContain("%");
    expect(overridden.series[0].tooltip.valueFormatter(42)).toBe("42");
  });

  it("keeps null delivery observations distinct from observed zeroes", () => {
    const option = cartesianOption(element(), {
      data: [
        { week: "W1", count: 0 },
        { week: "W2", count: null },
      ],
      x: { field: "week" },
      series: [{ field: "count", label: "Count" }],
      kind: "column",
    }) as any;
    expect(option.series[0].data).toEqual([0, null]);
    expect(option.series[0].tooltip.valueFormatter(null)).toBe("—");
  });
});

describe("Combo axes and column geometry", () => {
  const rows = [{ day: "Mon", cases: 101, returns: -3, service: 98 }];

  it("starts the axis containing columns at zero by default, not the line-only axis", () => {
    const option = comboOption(element(), {
      data: rows,
      x: { field: "day" },
      series: [
        { field: "cases", label: "Cases", type: "column" },
        { field: "service", label: "Service", type: "line", axis: "secondary" },
      ],
    }) as any;
    expect(option.yAxis[0].scale).toBe(false);
    expect(option.yAxis[1].scale).toBe(true);
    const override = comboOption(element(), {
      data: rows,
      x: { field: "day" },
      y: { includeZero: false },
      series: [{ field: "cases", label: "Cases", type: "column" }],
    }) as any;
    expect(override.yAxis.scale).toBe(true);
  });

  it("includes zero on a secondary column axis without changing a primary line-only axis", () => {
    const option = comboOption(element(), {
      data: rows,
      x: { field: "day" },
      series: [
        { field: "service", label: "Service", type: "line" },
        { field: "cases", label: "Cases", type: "column", axis: "secondary" },
      ],
    }) as any;
    expect(option.yAxis[0].scale).toBe(true);
    expect(option.yAxis[1].scale).toBe(false);
  });

  it("inherits the matching primary or secondary axis format for each tooltip", () => {
    const option = comboOption(element(), {
      data: rows,
      x: { field: "day" },
      y: { format: { type: "integer" } },
      secondaryY: { format: { type: "percent", input: "percent" } },
      series: [
        { field: "cases", label: "Cases", type: "column" },
        { field: "service", label: "Service", type: "line", axis: "secondary" },
      ],
    }) as any;
    expect(option.series[0].tooltip.valueFormatter(101)).toBe("101");
    expect(option.series[1].tooltip.valueFormatter(98)).toContain("%");
  });

  it("rounds a negative unstacked combo column at the bottom", () => {
    const option = comboOption(element(), {
      data: rows,
      x: { field: "day" },
      series: [
        { field: "returns", label: "Returns", type: "column" },
        { field: "cases", label: "Cases", type: "line" },
      ],
    }) as any;
    expect(option.series[0].data[0]).toMatchObject({
      value: -3,
      itemStyle: { borderRadius: [0, 0, 4, 4] },
    });
    expect(option.series[1].data[0]).toBe(101);
  });
});

describe("comboOption", () => {
  it("supports independent primary and secondary axes", () => {
    const option = comboOption(element(), {
      data,
      x: { field: "category" },
      y: { label: "Amount", min: 0, format: { type: "integer" } },
      secondaryY: {
        label: "Service",
        min: 90,
        max: 100,
        format: { type: "percent" },
      },
      series: [
        { field: "amount", label: "Actual", type: "column" },
        {
          field: "percentage",
          label: "Service",
          type: "line",
          axis: "secondary",
          format: { type: "percent" },
        },
      ],
      referenceLines: [
        { value: 97, label: "SLA", axis: "secondary", intent: "success" },
      ],
      locale: "en-GB",
    }) as any;

    expect(Array.isArray(option.yAxis)).toBe(true);
    expect(option.yAxis[0].name).toBe("Amount");
    expect(option.yAxis[1].name).toBe("Service");
    expect(option.yAxis[1].max).toBe(100);
    expect(option.series[0].yAxisIndex).toBe(0);
    expect(option.series[1].yAxisIndex).toBe(1);
    expect(option.series[1].markLine.data[0].yAxis).toBe(97);
  });

  it("preserves regular source buckets and rotates short time ranges by default", () => {
    const weeklyData = [
      { at: "2026-06-01", orders: 1180, average: 34 },
      { at: "2026-06-08", orders: 1290, average: 31 },
      { at: "2026-06-15", orders: 1360, average: 29 },
      { at: "2026-06-22", orders: 1315, average: 30 },
    ];
    const option = comboOption(element(), {
      data: weeklyData,
      x: { field: "at", scale: "time", label: "Week" },
      series: [
        { field: "orders", label: "Orders", type: "column" },
        { field: "average", label: "Processing", type: "line" },
      ],
      locale: "en-GB",
    }) as any;

    expect(option.xAxis.type).toBe("category");
    expect(option.xAxis.data).toEqual(["1 Jun", "8 Jun", "15 Jun", "22 Jun"]);
    expect(option.xAxis.axisLabel.formatter).toBeUndefined();
    expect(option.xAxis.axisLabel.rotate).toBe(35);
    expect(option.xAxis.axisLabel.hideOverlap).toBe(true);
    expect(option.xAxis.axisLabel.interval).toBe(0);
    expect(option.xAxis.nameGap).toBe(46);
    expect(option.series[0].data).toEqual([1180, 1290, 1360, 1315]);
  });

  it("supports continuous time ticks and explicit label rotation overrides", () => {
    const weeklyData = [
      { at: "2026-06-01", orders: 1180 },
      { at: "2026-06-08", orders: 1290 },
      { at: "2026-06-15", orders: 1360 },
    ];
    const option = cartesianOption(element(), {
      data: weeklyData,
      x: {
        field: "at",
        scale: "time",
        timeTicks: "scale",
        labelRotation: 20,
      },
      series: [{ field: "orders", label: "Orders" }],
      kind: "line",
      locale: "en-GB",
    }) as any;

    expect(option.xAxis.type).toBe("time");
    expect(option.xAxis.data).toBeUndefined();
    expect(option.xAxis.axisLabel.rotate).toBe(20);
    expect(option.series[0].data).toEqual([
      [expect.any(Number), 1180],
      [expect.any(Number), 1290],
      [expect.any(Number), 1360],
    ]);
  });

  it("suppresses redundant horizontal bar category-axis titles", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category", label: "Customer" },
      y: { label: "Cases" },
      series: [{ field: "amount", label: "Amount" }],
      kind: "bar",
    }) as any;

    expect(option.yAxis.name).toBeUndefined();
    expect(option.xAxis.name).toBe("Cases");
    expect(option.yAxis.data).toEqual(["A", "B"]);
  });

  it("keeps reference labels horizontal with a chart-background knockout", () => {
    const option = cartesianOption(element(), {
      data,
      x: { field: "category" },
      y: { min: 0, max: 25 },
      series: [{ field: "amount", label: "Amount" }],
      kind: "bar",
      referenceLines: [{ value: 15, label: "Warning", intent: "warning" }],
    }) as any;

    const label = option.series[0].markLine.data[0].label;
    expect(label.rotate).toBe(0);
    expect(label.distance).toBe(6);
    expect(label.backgroundColor).toBeTruthy();
  });

  it("can stack only combo column series", () => {
    const option = comboOption(element(), {
      data,
      x: { field: "category" },
      series: [
        { field: "amount", label: "Actual", type: "column" },
        { field: "target", label: "Target", type: "column" },
        { field: "percentage", label: "Service", type: "line" },
      ],
      columnMode: "stacked",
    }) as any;

    expect(option.series[0].stack).toBe("combo-columns-primary");
    expect(option.series[1].stack).toBe("combo-columns-primary");
    expect(option.series[2].stack).toBeUndefined();
  });
});

describe("pieOption", () => {
  it("uses numeric value fields and platform accessibility defaults", () => {
    const option = pieOption(element(), {
      data,
      categoryField: "category",
      valueField: "amount",
      valueFormat: { type: "integer" },
      locale: "en-GB",
    }) as any;
    expect(option.series[0].data).toEqual([
      { name: "A", value: 10 },
      { name: "B", value: 20 },
    ]);
    expect(option.aria).toEqual({ enabled: true, decal: { show: false } });
    expect(option.tooltip.valueFormatter(20)).toBe("20");
    expect(option.series[0].label.show).toBe(false);
    expect(option.series[0].itemStyle.borderWidth).toBe(2);
  });

  it("normalizes non-positive composition values so invalid slices cannot corrupt geometry", () => {
    const option = pieOption(element(), {
      data: [
        { category: "Negative", amount: -4 },
        { category: "Zero", amount: 0 },
        { category: "Positive", amount: 6 },
      ],
      categoryField: "category",
      valueField: "amount",
    }) as any;

    expect(option.series[0].data).toEqual([{ name: "Positive", value: 6 }]);
  });

  it("supports percentage/value labels and legend placement without changing geometry on hover", () => {
    const option = pieOption(element(), {
      data,
      categoryField: "category",
      valueField: "amount",
      valueFormat: { type: "integer" },
      labels: "category-and-percent",
      legend: { position: "right", interactive: false },
      locale: "en-GB",
    }) as any;

    expect(option.legend.right).toBe(0);
    expect(option.legend.selectedMode).toBe(false);
    expect(option.series[0].center).toEqual(["40%", "50%"]);
    expect(
      option.series[0].label.formatter({ name: "A", value: 10, percent: 33.3 }),
    ).toMatch(/A.*33\.3%/);
    expect(option.series[0].emphasis.scale).toBe(false);
  });

  it("renders composition legend values beside right-positioned labels", () => {
    const option = pieOption(element(), {
      data,
      categoryField: "category",
      valueField: "amount",
      valueFormat: { type: "integer" },
      donut: true,
      legend: { position: "right", values: "value" },
      locale: "en-GB",
    }) as any;

    expect(option.legend.orient).toBe("vertical");
    expect(option.legend.formatter("A")).toContain("10");
    expect(option.legend.formatter("B")).toContain("20");
    expect(option.legend.textStyle.rich.value.align).toBe("right");
    expect(option.series[0].center[0]).toBe("32%");
  });

  it("aggregates same-named legend slices instead of discarding earlier values", () => {
    const option = pieOption(element(), {
      data: [
        { category: "Inbound", amount: 8 },
        { category: "Outbound", amount: 3 },
        { category: "Inbound", amount: 5 },
      ],
      categoryField: "category",
      valueField: "amount",
      legend: { position: "right", values: "value" },
      locale: "en-GB",
    }) as any;
    expect(option.legend.formatter("Inbound")).toContain("13");
    expect(option.legend.formatter("Outbound")).toContain("3");
    expect(option.series[0].data).toEqual([
      { name: "Inbound", value: 13 },
      { name: "Outbound", value: 3 },
    ]);
  });

  it("maps semantic composition tones without exposing arbitrary colour props", () => {
    const target = element({
      "--pm-success": "160 84% 39%",
      "--pm-warning": "38 92% 50%",
    });
    const option = pieOption(target, {
      data: [
        { category: "Healthy", amount: 9, tone: "success" },
        { category: "Degraded", amount: 2, tone: "warning" },
      ],
      categoryField: "category",
      valueField: "amount",
      toneField: "tone",
      donut: true,
    }) as any;

    expect(option.series[0].data[0].itemStyle.color).toBeTruthy();
    expect(option.series[0].data[1].itemStyle.color).toBeTruthy();
    expect(option.series[0].data[0].itemStyle.color).not.toBe(
      option.series[0].data[1].itemStyle.color,
    );
  });
});

describe("Composition and continuous-axis regressions", () => {
  it("does not present null in a continuous-axis tooltip as an observed zero", () => {
    const option = cartesianOption(element(), {
      data: [
        { at: "2026-01-01", count: 0 },
        { at: "2026-01-02", count: null },
      ],
      x: { field: "at", scale: "time", timeTicks: "scale" },
      series: [{ field: "count", label: "Count" }],
      kind: "line",
    }) as any;
    expect(option.series[0].data[1][1]).toBeNull();
    expect(
      option.series[0].tooltip.valueFormatter([Date.UTC(2026, 0, 2), null]),
    ).toBe("—");
    expect(
      option.series[0].tooltip.valueFormatter([Date.UTC(2026, 0, 1), 0]),
    ).toBe("0");
  });

  it("omits invalid numeric X coordinates without deleting real gap points", () => {
    const option = cartesianOption(element(), {
      data: [
        { minute: 1, value: 9 },
        { minute: null, value: 12 },
        { minute: 2, value: null },
      ],
      x: { field: "minute", scale: "number" },
      series: [{ field: "value", label: "Value" }],
      kind: "line",
    }) as any;
    expect(option.series[0].data).toEqual([
      [1, 9],
      [2, null],
    ]);
  });
});
