import { cleanup, render } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ComboChart } from "./ComboChart";

const rows = [{ bucket: "A", v: 10 }];
const emptyRows: typeof rows = [];
const props = {
  label: "Operational volume",
  description: "Daily case volume",
  data: rows,
  x: { field: "bucket" as const },
  series: [{ field: "v" as const, label: "Volume", type: "column" as const }],
};

afterEach(cleanup);

describe("ComboChart states", () => {
  it("renders a custom empty state without invoking the renderer", () => {
    const { getByRole } = render(
      <ComboChart
        {...props}
        data={emptyRows}
        emptyMessage="No records"
        height={260}
      />,
    );
    expect(getByRole("status").textContent).toBe("No records");
  });

  it("gives errors precedence over loading and preserves explicit height", () => {
    const { getByRole } = render(
      <ComboChart
        {...props}
        loading
        errorMessage="Source unavailable"
        height={280}
      />,
    );
    const alert = getByRole("alert");
    expect(alert.textContent).toBe("Source unavailable");
    expect((alert as HTMLElement).style.height).toBe("280px");
  });

  it("exposes the loading state while the data is pending", () => {
    const { getByRole } = render(
      <ComboChart {...props} loading loadingMessage="Fetching samples" />,
    );
    expect(getByRole("status").textContent).toBe("Fetching samples");
  });
});
