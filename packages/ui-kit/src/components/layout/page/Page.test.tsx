import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../../extensions";
import type {
  UiExtensionResolveRequest,
  UiResolvedContribution,
} from "../../../extensions/types";
import { Page, type PageItemContribution } from "./Page";

function runtime(): UiExtensionRuntime {
  return {
    registerSurface: () => undefined,
    renderUi: () => null,
    async resolveUi<TContribution = unknown, TPayload = unknown>(
      request: UiExtensionResolveRequest<TPayload>,
    ): Promise<UiResolvedContribution<TContribution>[]> {
      const contributions =
        request.surface === "page" && request.point === "items"
          ? [
              {
                id: "page-extension",
                extensionKey: "page-extension",
                sourcePluginIdentifier: "test.plugin",
                order: 1500,
                contribution: {
                  key: "extension",
                  order: 1500,
                  render: () => <div>Extension item</div>,
                } satisfies PageItemContribution,
              },
            ]
          : [];

      return contributions as unknown as UiResolvedContribution<TContribution>[];
    },
    runOperation: async ({ payload, execute }) => ({
      status: "completed",
      execution: "owner",
      result: await execute(payload),
    }),
    emitEvent: async () => undefined,
    resolveProviders: async () => [],
  };
}

describe("Page", () => {
  it("renders as the standard semantic page surface", () => {
    const { container } = render(
      <Page extension="customers.page">
        <div>Page body</div>
      </Page>,
    );

    const page = container.querySelector(".pm-page");
    expect(page).toHaveAttribute("data-pm-extension-surface", "page");
    expect(page).toHaveAttribute("data-pm-extension-key", "customers.page");
    expect(screen.getByText("Page body")).toBeInTheDocument();
  });

  it("merges contributed page items into stable owner ordering", async () => {
    const { container } = render(
      <UiExtensionRuntimeProvider runtime={runtime()}>
        <Page extension="customers.page">
          <div key="first">First owner item</div>
          <div key="second">Second owner item</div>
        </Page>
      </UiExtensionRuntimeProvider>,
    );

    await screen.findByText("Extension item");

    const text = container.querySelector(".pm-page")?.textContent ?? "";
    expect(text.indexOf("First owner item")).toBeLessThan(
      text.indexOf("Extension item"),
    );
    expect(text.indexOf("Extension item")).toBeLessThan(
      text.indexOf("Second owner item"),
    );
  });
});

describe("Page DOM semantics and owner interactions", () => {
  it("forwards an optional main landmark and ref without forcing one by default", () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container } = render(
      <Page role="main" aria-label="Customer page" ref={ref} id="customer-root">
        <div>Account data</div>
      </Page>,
    );
    const page = container.querySelector(".pm-page");
    expect(page).toHaveAttribute("role", "main");
    expect(page).toHaveAttribute("aria-label", "Customer page");
    expect(page).toHaveAttribute("id", "customer-root");
    expect(ref.current).toBe(page);
  });

  it("preserves real DOM reading order when keyed owner children change", () => {
    const make = (keys: string[]) => (
      <Page>
        {keys.map((key) => (
          <section key={key} data-owner-section={key}>
            {key}
          </section>
        ))}
      </Page>
    );
    const { container, rerender } = render(make(["inbound", "outbound"]));
    const order = () =>
      Array.from(container.querySelectorAll("[data-owner-section]")).map(
        (element) => element.getAttribute("data-owner-section"),
      );
    expect(order()).toEqual(["inbound", "outbound"]);
    rerender(make(["outbound", "inbound"]));
    expect(order()).toEqual(["outbound", "inbound"]);
  });

  it("preserves a numeric zero as a direct owner item", () => {
    const { container } = render(
      <Page>
        <span>Before</span>
        {0}
        <span>After</span>
      </Page>,
    );
    expect(container.querySelector(".pm-page")?.textContent).toBe(
      "Before0After",
    );
  });

  it("keeps a main landmark opt-in rather than nested by default", () => {
    const { container } = render(
      <Page>
        <section>Page content</section>
      </Page>,
    );
    expect(container.querySelector("main, [role=main]")).toBeNull();
  });
});
