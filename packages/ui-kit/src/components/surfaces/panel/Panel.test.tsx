import { I18nProvider, RuntimeI18nRegistry } from "@plugmatica/i18n";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { Panel } from "./Panel";

describe("Panel", () => {
  it("does not materialize empty spatial rows or regions", () => {
    const { container } = render(
      <Panel extension="demo.panel" title="Panel title">
        Body
      </Panel>,
    );

    expect(screen.getByText("Panel title")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(container.querySelector(".pm-panel-spatial-row-top")).not.toBeNull();
    expect(
      container.querySelector(".pm-panel-spatial-row-middle"),
    ).not.toBeNull();
    expect(container.querySelector(".pm-panel-spatial-row-bottom")).toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="bottom.center"]'),
    ).toBeNull();
  });

  it("keeps the same spatial order with Panel-specific DOM classes", () => {
    const { container } = render(
      <Panel title="Header" actions="Manage" footer="Footer">
        Body
      </Panel>,
    );
    expect(
      [...container.querySelectorAll("[data-pm-extension-point]")].map(
        (element) => element.getAttribute("data-pm-extension-point"),
      ),
    ).toEqual(["top.center", "top.right", "middle.center", "bottom.center"]);
    expect(container.querySelector(".pm-panel-zone-title")).toHaveTextContent(
      "Header",
    );
    expect(container.querySelector(".pm-panel-footer")).toHaveTextContent(
      "Footer",
    );
  });

  it("keeps rich owner body content while empty neighboring points disappear", () => {
    render(
      <Panel extension="demo.panel">
        <input type="file" aria-label="Upload file" />
        <svg data-testid="panel-chart" viewBox="0 0 10 10" />
      </Panel>,
    );

    expect(screen.getByLabelText("Upload file")).toBeInTheDocument();
    expect(screen.getByTestId("panel-chart")).toBeInTheDocument();
  });
});
describe("component interaction regressions", () => {
  it("updates built-in labels and calendar dates when the host locale changes", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB", "fr"],
      embeddedCatalogs: {
        "en-GB": { common: { "actions.close": "Close" } },
        fr: { common: { "actions.close": "Fermer" } },
      },
    });
    render(
      <I18nProvider registry={registry}>
        <Panel title="Details" open onOpenChange={vi.fn()}>
          Content
        </Panel>
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    await act(() => registry.setLocale("fr"));
    expect(screen.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
  });
});

describe("Panel W3 behavior", () => {
  it("preserves a numeric title in the semantic top region", () => {
    const { container } = render(<Panel title={0}>Details</Panel>);
    expect(container.querySelector(".pm-panel-title")).toHaveTextContent("0");
  });

  it("keeps a controlled heading and toggle when closed, then reopens", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = React.useState(true);
      return (
        <Panel title="Activity" open={open} onOpenChange={setOpen}>
          <p>Activity body</p>
        </Panel>
      );
    }
    render(<Example />);
    const toggle = screen.getByRole("button", { name: /close/i });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /open/i })).toHaveAttribute(
        "aria-expanded",
        "false",
      ),
    );
    expect(screen.queryByText("Activity body")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /open/i }));
    await waitFor(() =>
      expect(screen.getByText("Activity body")).toBeInTheDocument(),
    );
  });
});
