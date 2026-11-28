import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "@plugmatica/ui-kit/host";
import { cleanup, render } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { LineChart } from "./LineChart";

const base = {
  label: "Monthly customers",
  description: "Customer count by month",
  x: { field: "month" as const },
  series: [{ field: "total" as const, label: "Customers" }],
};

afterEach(cleanup);

describe("LineChart", () => {
  it("renders the platform empty state without loading the chart engine", () => {
    const { getByRole } = render(
      <LineChart {...base} data={[] as { month: string; total: number }[]} />,
    );
    expect(getByRole("status").textContent).toBe(
      "There is no data to visualize.",
    );
  });

  it("allows a translated domain-specific empty message", () => {
    const { getByRole } = render(
      <LineChart
        {...base}
        data={[] as { month: string; total: number }[]}
        emptyMessage="No customer history yet."
      />,
    );
    expect(getByRole("status").textContent).toBe("No customer history yet.");
  });

  it("renders an explicit loading state before evaluating empty data", () => {
    const { getByRole } = render(
      <LineChart
        {...base}
        data={[] as { month: string; total: number }[]}
        loading
        loadingMessage="Refreshing…"
      />,
    );
    expect(getByRole("status").textContent).toBe("Refreshing…");
  });

  it("keeps chart semantic identity on non-rendered chart states", () => {
    const { getByRole } = render(
      <LineChart
        {...base}
        extension="customers.trend"
        data={[] as { month: string; total: number }[]}
      />,
    );
    const state = getByRole("status");
    const surface = state.closest('[data-pm-extension-surface="chart"]');
    expect(surface?.getAttribute("data-pm-extension-key")).toBe(
      "customers.trend",
    );
    expect(surface?.getAttribute("data-pm-extension-component")).toBe(
      "LineChart",
    );
  });

  it("renders the standard contextual chart extension regions", () => {
    const runtime: UiExtensionRuntime = {
      registerSurface: () => undefined,
      renderUi: ({ point }) => (
        <span>
          {point === "before" ? "Before chart context" : "After chart context"}
        </span>
      ),
      resolveUi: async () => [],
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    const { getByText } = render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <LineChart
          {...base}
          extension="customers.trend"
          data={[] as { month: string; total: number }[]}
        />
      </UiExtensionRuntimeProvider>,
    );

    expect(getByText("Before chart context")).not.toBeNull();
    expect(getByText("After chart context")).not.toBeNull();
  });

  it("renders a caller-owned domain error as an alert", () => {
    const { getByRole } = render(
      <LineChart
        {...base}
        data={[{ month: "Jan", total: 10 }]}
        errorMessage="Report unavailable."
      />,
    );
    expect(getByRole("alert").textContent).toBe("Report unavailable.");
  });
});
