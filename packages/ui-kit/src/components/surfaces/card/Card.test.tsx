import { Button } from "../../../index";

import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../../extensions";
import { Card } from "./Card";

function runtimeWithTopLeftContribution(): UiExtensionRuntime {
  return {
    registerSurface: () => undefined,
    renderUi: (request) =>
      request.surface === "card" && request.point === "top.left" ? (
        <span>Injected brand</span>
      ) : null,
    resolveUi: async () => [],
    runOperation: async ({ payload, execute }) => ({
      status: "completed",
      execution: "owner",
      result: await execute(payload),
    }),
    emitEvent: async () => undefined,
    resolveProviders: async () => [],
  };
}

describe("Card Component", () => {
  it("renders title and description", () => {
    render(<Card title="Test Title" description="Test Description" />);
    expect(screen.getByText("Test Title")).toBeInTheDocument();
    expect(screen.getByText("Test Description")).toBeInTheDocument();
  });

  it("applies the correct variant data attribute", () => {
    const { container } = render(<Card variant="panel">Content</Card>);
    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveAttribute("data-variant", "panel");
  });

  it("renders footer when provided", () => {
    render(<Card footer={<div>Footer Content</div>}>Body</Card>);
    expect(screen.getByText("Footer Content")).toBeInTheDocument();
  });

  it("applies density and dividers data attributes", () => {
    const { container } = render(
      <Card density="compact" dividers="both">
        Content
      </Card>,
    );
    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveAttribute("data-density", "compact");
    expect(card).toHaveAttribute("data-dividers", "both");
  });

  it("renders numeric React nodes", () => {
    render(
      <Card title={0} footer={0}>
        {0}
      </Card>,
    );
    expect(screen.getAllByText("0")).toHaveLength(3);
  });

  it("renders the canonical actions region", () => {
    render(
      <Card title="Actions" actions={<button type="button">Manage</button>} />,
    );
    expect(screen.getByRole("button", { name: "Manage" })).toBeInTheDocument();
  });

  it("does not materialize empty spatial extension regions", () => {
    const { container } = render(<Card title="Summary">Body</Card>);

    expect(
      container.querySelector('[data-pm-extension-point="top.center"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="middle.center"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="top.left"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="bottom.center"]'),
    ).toBeNull();
    expect(
      container.querySelectorAll("[data-pm-extension-point]"),
    ).toHaveLength(2);
  });

  it("keeps rich owner content mounted when neighboring spatial regions are empty", () => {
    const { container } = render(
      <Card title="Import">
        <input type="file" aria-label="CSV file" />
        <svg data-testid="chart" viewBox="0 0 10 10" />
      </Card>,
    );

    expect(screen.getByLabelText("CSV file")).toBeInTheDocument();
    expect(screen.getByTestId("chart")).toBeInTheDocument();
    expect(
      container.querySelector('[data-pm-extension-point="middle.center"]'),
    ).not.toBeNull();
    expect(container.querySelectorAll(".pm-card-spatial-row")).toHaveLength(2);
    expect(container.querySelector(".pm-card-spatial-row-top")).not.toBeNull();
    expect(
      container.querySelector(".pm-card-spatial-row-middle"),
    ).not.toBeNull();
  });

  it("groups sparse top regions into one visual header row", () => {
    const { container } = render(
      <UiExtensionRuntimeProvider runtime={runtimeWithTopLeftContribution()}>
        <Card
          extension="test.card"
          dividers="header"
          actions={<button type="button">Status</button>}
        >
          Body
        </Card>
      </UiExtensionRuntimeProvider>,
    );

    const topRow = container.querySelector(".pm-card-spatial-row-top");
    expect(topRow).not.toBeNull();
    expect(topRow).toContainElement(screen.getByText("Injected brand"));
    expect(topRow).toContainElement(
      screen.getByRole("button", { name: "Status" }),
    );
    expect(
      topRow?.querySelector('[data-pm-extension-point="top.center"]'),
    ).toBeNull();
  });

  it("keeps the complete nine-zone order and surface-specific CSS", () => {
    const { container } = render(
      <Card title="Header" actions="Actions" footer="Footer">
        Body
      </Card>,
    );
    expect(
      [...container.querySelectorAll("[data-pm-extension-point]")].map(
        (element) => element.getAttribute("data-pm-extension-point"),
      ),
    ).toEqual(["top.center", "top.right", "middle.center", "bottom.center"]);
    expect(container.querySelector(".pm-card-zone-copy")).toHaveTextContent(
      "Header",
    );
    expect(container.querySelector(".pm-card-zone-footer")).toHaveTextContent(
      "Footer",
    );
  });

  it("does not mount spatial chrome when the card has no owner or contributed content", () => {
    const { container } = render(<Card />);

    expect(container.querySelector(".pm-card-spatial-grid")).toBeNull();
    expect(container.querySelector('[data-slot="card-content"]')).toBeNull();
  });

  it("preserves the public contentInset none contract on the semantic body", () => {
    const { container } = render(<Card contentInset="none">Body</Card>);

    expect(
      container.querySelector('[data-pm-extension-point="middle.center"]'),
    ).toHaveClass("pm-card-zone-body-flush");
  });
});
describe("component interaction regressions", () => {
  it("omits empty Card regions and detects icon-only public Buttons", () => {
    const { container } = render(
      <>
        <Card
          footer={
            <>
              {null}
              {false}
            </>
          }
        >
          Body
        </Card>
        <Button leading={<svg />} aria-label="Search" />
      </>,
    );
    expect(container.querySelector('[data-slot="card-header"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute(
      "data-icon-only",
    );
  });
});
