import * as React from "react";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Stat } from "./Stat";

describe("Stat", () => {
  it("renders a semantic metric using the Data Viz formatter", () => {
    const { container } = render(
      <Stat
        label="Utilisation"
        value={82}
        format={{ type: "percent" }}
        supportingText="Target 85%"
      />,
    );
    expect(container.querySelector('[data-slot="stat"]')).not.toBeNull();
    expect(container.textContent).toContain("Utilisation");
    expect(container.textContent).toContain("82%");
    expect(container.textContent).toContain("Target 85%");
  });

  it("renders platform-owned trend, status and supporting regions", () => {
    const { container } = render(
      <Stat
        label="On-time"
        value={96.8}
        format={{ type: "percent" }}
        variant="panel"
        size="lg"
        accent
        status={{ label: "On track", tone: "success" }}
        trend={{
          value: 1.4,
          format: { type: "percent" },
          direction: "up",
          tone: "success",
          label: "vs last week",
        }}
        meta="Target 97% SLA"
        footer="Updated 5 min ago"
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    expect(stat?.getAttribute("data-variant")).toBe("panel");
    expect(stat?.getAttribute("data-size")).toBe("lg");
    expect(stat?.getAttribute("data-accent")).toBe("true");
    expect(container.textContent).toContain("96.8%");
    expect(container.textContent).toContain("1.4%");
    expect(container.textContent).toContain("vs last week");
    expect(container.textContent).toContain("On track");
    expect(container.textContent).toContain("Target 97% SLA");
    expect(container.textContent).toContain("Updated 5 min ago");
    expect(container.querySelector(".pm-data-viz-stat-value")).not.toBeNull();
    expect(container.querySelector(".pm-data-viz-stat-trend")).not.toBeNull();
    expect(container.querySelector(".pm-data-viz-stat-status")).not.toBeNull();
  });

  it("keeps supporting and meta context in one compact details row", () => {
    const { container } = render(
      <Stat
        label="Average dwell"
        value={43}
        supportingText="Gate to release"
        meta="Target 45 mins"
      />,
    );

    const details = container.querySelector(".pm-data-viz-stat-details");
    expect(details).not.toBeNull();
    expect(details?.textContent).toContain("Gate to release");
    expect(details?.textContent).toContain("Target 45 mins");
  });

  it("renders an accessible bounded progress indicator", () => {
    const { getByRole } = render(
      <Stat
        label="On-time"
        value={96.8}
        format={{ type: "percent" }}
        progress={{ value: 96.8, label: "SLA attainment", tone: "warning" }}
      />,
    );

    const progress = getByRole("progressbar", { name: "SLA attainment" });
    expect(progress.getAttribute("aria-valuemin")).toBe("0");
    expect(progress.getAttribute("aria-valuemax")).toBe("100");
    expect(progress.getAttribute("aria-valuenow")).toBe("96.8");
  });

  it("normalizes invalid progress bounds consistently for visuals and ARIA", () => {
    const { getByRole, container } = render(
      <Stat
        label="Capacity"
        value={12}
        progress={{ value: Number.NaN, max: 0 }}
      />,
    );

    const progress = getByRole("progressbar", { name: "Capacity" });
    expect(progress.getAttribute("aria-valuemax")).toBe("100");
    expect(progress.getAttribute("aria-valuenow")).toBe("0");
    expect(
      (
        container.querySelector(
          ".pm-data-viz-stat-progress-value",
        ) as HTMLElement
      ).style.width,
    ).toBe("0%");
    expect(container.textContent).not.toContain("Progress");
  });

  it("keeps accent emphasis opt-in", () => {
    const { container } = render(
      <Stat label="Orders" value={18} variant="panel" />,
    );

    expect(
      container
        .querySelector('[data-slot="stat"]')
        ?.getAttribute("data-accent"),
    ).toBe("false");
  });

  it("automatically compacts large primary values and preserves the exact value", () => {
    const { container } = render(
      <Stat
        label="Total ARR"
        value={4_608_000}
        format={{ type: "currency", currency: "GBP" }}
        variant="panel"
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    const value = container.querySelector(".pm-data-viz-stat-value");
    const displayValue = container.querySelector(
      ".pm-data-viz-stat-value-display",
    );
    const accessibleValue = container.querySelector(
      ".pm-data-viz-stat-value-accessible",
    );
    expect(stat?.getAttribute("data-value-display")).toBe("auto");
    expect(stat?.getAttribute("data-value-compacted")).toBe("true");
    expect(displayValue?.textContent).toMatch(/4[.,]608.*M/);
    expect(displayValue?.getAttribute("aria-hidden")).toBe("true");
    expect(accessibleValue?.textContent).toBe(value?.getAttribute("title"));
  });

  it("normalizes single-letter compact magnitude suffixes to uppercase", () => {
    const { container } = render(
      <Stat
        label="Total ARR"
        value={4_608_000}
        format={{ type: "currency", currency: "GBP" }}
      />,
    );

    expect(
      container.querySelector(".pm-data-viz-stat-value-display")?.textContent,
    ).toMatch(/M/);
    expect(
      container.querySelector(".pm-data-viz-stat-value-display")?.textContent,
    ).not.toMatch(/m/);
  });

  it("uses up to four significant digits without padding compact values", () => {
    const cases = [
      [460_800, /460[.,]8.*K/i],
      [4_608_000, /4[.,]608.*M/i],
      [46_080_000, /46[.,]08.*M/i],
      [460_800_000, /460[.,]8.*M/i],
      [4_600_000, /4[.,]6.*M/i],
    ] as const;

    for (const [value, expected] of cases) {
      const { container, unmount } = render(
        <Stat
          label="Revenue"
          value={value}
          format={{ type: "currency", currency: "GBP" }}
        />,
      );

      const displayValue = container.querySelector(
        ".pm-data-viz-stat-value-display",
      );
      expect(displayValue?.textContent).toMatch(expected);
      expect(displayValue?.textContent).not.toMatch(/[.,]0+\s*[KMB]/i);
      unmount();
    }
  });

  it("keeps smaller values exact in automatic mode", () => {
    const { container } = render(
      <Stat label="Orders" value={99_999} format={{ type: "integer" }} />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    const value = container.querySelector(".pm-data-viz-stat-value");
    expect(stat?.getAttribute("data-value-compacted")).toBe("false");
    expect(value?.textContent).toBe(value?.getAttribute("title"));
    expect(
      container.querySelector(".pm-data-viz-stat-value-accessible"),
    ).toBeNull();
  });

  it("supports explicit full and compact primary-value policies", () => {
    const { container, rerender } = render(
      <Stat
        label="Revenue"
        value={4_608_000}
        format={{ type: "currency", currency: "GBP" }}
        valueDisplay="full"
      />,
    );

    let stat = container.querySelector('[data-slot="stat"]');
    let value = container.querySelector(".pm-data-viz-stat-value");
    expect(stat?.getAttribute("data-value-display")).toBe("full");
    expect(stat?.getAttribute("data-value-compacted")).toBe("false");
    expect(value?.textContent).toBe(value?.getAttribute("title"));

    rerender(
      <Stat
        label="Revenue"
        value={12_450}
        format={{ type: "currency", currency: "GBP" }}
        valueDisplay="compact"
      />,
    );

    stat = container.querySelector('[data-slot="stat"]');
    value = container.querySelector(".pm-data-viz-stat-value");
    expect(stat?.getAttribute("data-value-display")).toBe("compact");
    expect(stat?.getAttribute("data-value-compacted")).toBe("true");
    expect(
      container.querySelector(".pm-data-viz-stat-value-display")?.textContent,
    ).not.toBe(value?.getAttribute("title"));
  });

  it("respects explicit notation while valueDisplay remains automatic", () => {
    const { container } = render(
      <Stat
        label="Revenue"
        value={4_608_000}
        format={{ type: "currency", currency: "GBP", notation: "standard" }}
      />,
    );

    expect(
      container
        .querySelector('[data-slot="stat"]')
        ?.getAttribute("data-value-compacted"),
    ).toBe("false");
  });

  it("renders a stable loading state without stale metric content", () => {
    const { container } = render(
      <Stat
        label="Revenue"
        value={1245000}
        status={{ label: "On plan", tone: "success" }}
        trend={{ value: 4.2, direction: "up", tone: "success" }}
        supportingText="Current month"
        progress={{ value: 84, label: "Plan attainment" }}
        footer="Updated 2 min ago"
        variant="panel"
        loading
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    expect(stat?.getAttribute("aria-busy")).toBe("true");
    expect(stat?.getAttribute("data-loading")).toBe("true");
    expect(container.textContent).toContain("Revenue");
    expect(container.textContent).not.toContain("On plan");
    expect(container.textContent).not.toContain("Current month");
    expect(container.textContent).not.toContain("Updated 2 min ago");
    expect(
      container.querySelector(".pm-data-viz-stat-skeleton-value"),
    ).not.toBeNull();
    expect(container.querySelector("[role=progressbar]")).toBeNull();
  });

  it("keeps icon layout inline by default so the value starts below the label row", () => {
    const { container } = render(
      <Stat
        label="On-time delivery"
        value={96.8}
        icon={<svg aria-hidden="true" />}
        variant="panel"
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    expect(stat?.getAttribute("data-icon-layout")).toBe("inline");
    expect(stat?.hasAttribute("data-icon-align")).toBe(false);
    expect(
      container.querySelector(
        ".pm-data-viz-stat-heading .pm-data-viz-stat-icon",
      ),
    ).not.toBeNull();
    expect(
      container.querySelector(".pm-data-viz-stat-icon-leading"),
    ).toBeNull();
  });

  it("supports a top-aligned leading dashboard icon without coupling it to the label row", () => {
    const { container } = render(
      <Stat
        label="Installed plugins"
        value={16}
        icon={<svg aria-hidden="true" />}
        iconLayout="leading"
        variant="panel"
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    expect(stat?.getAttribute("data-icon-layout")).toBe("leading");
    expect(stat?.getAttribute("data-icon-align")).toBe("top");
    expect(
      container.querySelector(".pm-data-viz-stat-icon-leading"),
    ).not.toBeNull();
    expect(
      container.querySelector(
        ".pm-data-viz-stat-heading .pm-data-viz-stat-icon",
      ),
    ).toBeNull();
  });

  it("supports vertically centred leading icons for compact summary cards", () => {
    const { container } = render(
      <Stat
        label="Runtime health"
        value="Healthy"
        icon={<svg aria-hidden="true" />}
        iconLayout="leading"
        iconAlign="center"
        variant="panel"
      />,
    );

    const stat = container.querySelector('[data-slot="stat"]');
    expect(stat?.getAttribute("data-icon-align")).toBe("center");
  });

  it("leaves icon geometry to Stat styles instead of injecting inline sizing", () => {
    const { container } = render(
      <Stat
        label="Customers"
        value={24}
        icon={<svg data-testid="stat-icon" aria-hidden="true" />}
        iconLayout="leading"
        size="lg"
        variant="panel"
      />,
    );

    const icon = container.querySelector('[data-testid="stat-icon"]');
    expect(icon?.getAttribute("width")).toBeNull();
    expect(icon?.getAttribute("height")).toBeNull();
    expect(icon?.getAttribute("style")).toBeNull();
  });
  it("does not round positive fractional progress to zero or incomplete progress to 100%", () => {
    const { container, rerender } = render(
      <Stat
        label="Progress"
        value={0.4}
        progress={{ value: 0.4, label: "Complete" }}
      />,
    );
    expect(container.textContent).toContain("0.4%");
    rerender(
      <Stat
        label="Progress"
        value={99.8}
        progress={{ value: 99.8, label: "Complete" }}
      />,
    );
    expect(container.textContent).toContain("99.8%");
    expect(
      container
        .querySelector('[role="progressbar"]')
        ?.getAttribute("aria-valuenow"),
    ).toBe("99.8");
  });

  it("keeps loading aria-busy true when a forwarded attribute attempts to clear it", () => {
    const { container } = render(
      <Stat label="Loading" value={0} loading aria-busy={false} />,
    );
    expect(
      container.querySelector('[data-slot="stat"]')?.getAttribute("aria-busy"),
    ).toBe("true");
  });
});

describe("Stat embedded history and drill-down", () => {
  it("reuses the accessible Sparkline with gaps, baseline and normalized height", () => {
    const { getByRole, container, rerender, queryByRole } = render(
      <Stat
        label="Orders"
        value={18}
        sparkline={{
          values: [1, 3, null, 4, 8],
          label: "Orders over five days",
          tone: "success",
          variant: "area",
          baseline: 3,
          height: 48,
        }}
      />,
    );
    expect(getByRole("img", { name: "Orders over five days" })).toBeTruthy();
    expect(
      container.querySelectorAll(".pm-data-viz-sparkline-line"),
    ).toHaveLength(2);
    expect(
      container.querySelector(".pm-data-viz-sparkline-baseline"),
    ).not.toBeNull();
    expect(
      container.querySelector<HTMLElement>('[data-slot="data-viz-sparkline"]')
        ?.style.height,
    ).toBe("48px");
    rerender(
      <Stat
        label="Orders"
        value={18}
        loading
        sparkline={{
          values: [1, 3],
          label: "Orders over five days",
          height: 48,
        }}
      />,
    );
    expect(queryByRole("img")).toBeNull();
    expect(
      container.querySelector<HTMLElement>(
        ".pm-data-viz-stat-skeleton-sparkline",
      )?.parentElement?.style.height,
    ).toBe("48px");
  });

  it("activates the native drill-down button and non-interactive card content exactly once", () => {
    const activate = vi.fn();
    const secondary = vi.fn();
    const { getByRole, getByText, container, rerender } = render(
      <Stat
        label="Orders"
        value={18}
        variant="panel"
        action={{ label: "View orders", onSelect: activate }}
        footer={<button onClick={secondary}>Refresh</button>}
      />,
    );
    fireEvent.click(getByText("Orders"));
    expect(activate).toHaveBeenCalledTimes(1);
    fireEvent.click(getByRole("button", { name: "View orders" }));
    expect(activate).toHaveBeenCalledTimes(2);
    fireEvent.click(getByRole("button", { name: "Refresh" }));
    expect(secondary).toHaveBeenCalledTimes(1);
    expect(activate).toHaveBeenCalledTimes(2);
    expect(
      container.querySelector('[data-slot="stat"]')?.getAttribute("role"),
    ).toBeNull();
    rerender(
      <Stat
        label="Orders"
        value={18}
        action={{ label: "View orders", onSelect: activate, disabled: true }}
      />,
    );
    expect(
      (getByRole("button", { name: "View orders" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    fireEvent.click(getByText("Orders"));
    expect(activate).toHaveBeenCalledTimes(2);
    rerender(
      <Stat
        label="Orders"
        value={18}
        action={{ label: "View orders", onSelect: activate }}
        loading
        footer="Updated just now"
      />,
    );
    fireEvent.click(getByText("Orders"));
    expect(activate).toHaveBeenCalledTimes(2);
    expect(
      container.querySelector(".pm-data-viz-stat-skeleton-action"),
    ).not.toBeNull();
    expect(
      container.querySelector(".pm-data-viz-stat-skeleton-footer"),
    ).not.toBeNull();
  });
});

it("embeds one compact sparkline beside the value and preserves its loading height", () => {
  const series = {
    values: [1, null, 3],
    label: "Orders history",
    placement: "inline" as const,
    connectMissing: true,
  };
  const { container, getByRole, queryByRole, rerender } = render(
    <Stat label="Orders" value={18} sparkline={series} />,
  );
  const group = container.querySelector(
    ".pm-data-viz-stat-value-with-sparkline",
  );
  expect(group?.contains(getByRole("img", { name: "Orders history" }))).toBe(
    true,
  );
  expect(group?.querySelectorAll(".pm-data-viz-sparkline-line")).toHaveLength(
    1,
  );
  expect(group?.querySelector(".pm-data-viz-sparkline-end")).toBeNull();
  rerender(
    <Stat
      label="Orders"
      value={18}
      trend={{ value: "+7%", direction: "up" }}
      sparkline={{ ...series, height: 20, showEndPoint: true }}
    />,
  );
  expect(
    group
      ?.querySelector(".pm-data-viz-stat-inline-metric")
      ?.contains(group?.querySelector(".pm-data-viz-stat-trend") ?? null),
  ).toBe(true);
  expect(
    group?.querySelector<HTMLElement>('[data-size="sm"]')?.style.height,
  ).toBe("20px");
  expect(group?.querySelector(".pm-data-viz-sparkline-end")).not.toBeNull();
  rerender(<Stat label="Orders" value={18} sparkline={series} />);
  expect(
    group?.querySelector<HTMLElement>('[data-size="sm"]')?.style.height,
  ).toBe("28px");
  rerender(<Stat label="Orders" value={18} sparkline={series} loading />);
  expect(queryByRole("img")).toBeNull();
  expect(
    container.querySelector<HTMLElement>(".pm-data-viz-stat-skeleton-sparkline")
      ?.parentElement?.style.height,
  ).toBe("28px");
  rerender(
    <Stat
      label="Orders"
      value={18}
      sparkline={{ ...series, placement: "below" }}
    />,
  );
  expect(
    container.querySelector(".pm-data-viz-stat-value-with-sparkline"),
  ).toBeNull();
  expect(
    container.querySelector<HTMLElement>('[data-slot="data-viz-sparkline"]')
      ?.style.height,
  ).toBe("32px");
  expect(container.querySelector(".pm-data-viz-sparkline-end")).not.toBeNull();
});
