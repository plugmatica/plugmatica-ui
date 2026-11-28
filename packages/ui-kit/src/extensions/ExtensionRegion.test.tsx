import { render } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { ExtensionRegion } from "./ExtensionRegion";
import type { SemanticExtensionScope } from "./useSemanticExtension";

function scope(rendered: React.ReactNode = null): SemanticExtensionScope {
  return {
    enabled: true,
    surface: "card",
    surfaceKey: "customer.summary",
    component: "Card",
    descriptor: null,
    owner: null,
    dataAttributes: {},
    point: () => ({
      key: "bottom.center",
      multiple: true,
      label: "Bottom center",
      description: "Footer region",
      group: "Spatial",
      importance: "primary",
    }),
    has: () => true,
    render: vi.fn(() => rendered),
    resolve: vi.fn(async () => []),
    runOperation: vi.fn(),
  } as unknown as SemanticExtensionScope;
}

describe("ExtensionRegion", () => {
  it("does not create layout DOM for an empty extension point", () => {
    const { container } = render(
      <ExtensionRegion scope={scope()} point="bottom.center" />,
    );

    expect(container.querySelector("[data-pm-extension-point]")).toBeNull();
  });

  it("renders and instruments a point when owner content exists", () => {
    const { container } = render(
      <ExtensionRegion scope={scope()} point="bottom.center">
        Footer
      </ExtensionRegion>,
    );

    const region = container.querySelector(
      '[data-pm-extension-point="bottom.center"]',
    );
    expect(region).not.toBeNull();
    expect(region).toHaveTextContent("Footer");
  });

  it("renders and instruments a point when an extension contributes content", () => {
    const { container } = render(
      <ExtensionRegion
        scope={scope(<span>Contribution</span>)}
        point="bottom.center"
      />,
    );

    const region = container.querySelector(
      '[data-pm-extension-point="bottom.center"]',
    );
    expect(region).not.toBeNull();
    expect(region).toHaveTextContent("Contribution");
  });
});
