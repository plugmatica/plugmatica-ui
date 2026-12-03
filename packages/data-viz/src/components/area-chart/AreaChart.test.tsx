import { cleanup, render } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { AreaChart } from "./AreaChart";

const base = {
  label: "Sensor output",
  description: "MWh per weekday, including missing telemetry",
  x: { field: "day" as const },
  series: [{ field: "output" as const, label: "Output" }],
  data: [
    { day: "Monday", output: null },
    { day: "Tuesday", output: 12 },
  ],
};

afterEach(cleanup);

describe("AreaChart", () => {
  it("shows the custom empty state when all observations are missing", () => {
    const { getByRole } = render(
      <AreaChart
        {...base}
        data={[{ day: "Mon", output: null }]}
        emptyMessage="No readings"
      />,
    );
    expect(getByRole("status").textContent).toBe("No readings");
  });

  it("prioritizes a domain error over loading and observes explicit height", () => {
    const { getByRole } = render(
      <AreaChart
        {...base}
        loading
        errorMessage="Sensor offline"
        height={280}
      />,
    );
    const alert = getByRole("alert");
    expect(alert.textContent).toBe("Sensor offline");
    expect((alert as HTMLElement).style.height).toBe("280px");
  });

  it("uses the localized loading state for pending data", () => {
    const { getByRole } = render(
      <AreaChart {...base} loading loadingMessage="Reading sensors" />,
    );
    expect(getByRole("status").textContent).toBe("Reading sensors");
  });
});
