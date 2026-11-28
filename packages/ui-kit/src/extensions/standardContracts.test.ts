import { standardExtensionSurfaces } from "@plugmatica/semantic-contracts";
import { describe, expect, it } from "vitest";

import type { CompiledExtensionCarrier } from "./compiledMetadata";
import { resolveSemanticComponentRuntime } from "./semanticComponent";
import { useSemanticExtension } from "./useSemanticExtension";

// The hook import above is intentional: compile-time coupling ensures UI-kit's
// standard runtime consumes the same semantic-contracts catalog rather than a local copy.
void useSemanticExtension;

describe("standard surface contract consolidation", () => {
  it("keeps instance identity separate from standard contract identity", () => {
    const first = resolveSemanticComponentRuntime(
      {
        __pmExtension: {
          key: "customer.detail.tabs",
          surface: "tabs",
          contract: { ...standardExtensionSurfaces.tabs.contract },
          scope: "customer.detail",
        },
      } as CompiledExtensionCarrier,
      "tabs",
    );
    const second = resolveSemanticComponentRuntime(
      {
        __pmExtension: {
          key: "orders.detail.tabs",
          surface: "tabs",
          contract: { ...standardExtensionSurfaces.tabs.contract },
          scope: "orders.detail",
        },
      } as CompiledExtensionCarrier,
      "tabs",
    );

    expect(first.extensionKey).not.toBe(second.extensionKey);
    expect(first.metadata?.contract).toEqual(second.metadata?.contract);
    expect(first.metadata?.contract.id).toBe("plugmatica.ui.tabs");
  });

  it("rejects compiler/runtime drift from the canonical standard contract", () => {
    expect(() =>
      resolveSemanticComponentRuntime(
        {
          __pmExtension: {
            key: "customer.detail.tabs",
            surface: "tabs",
            contract: { id: "plugmatica.customer.tabs", version: "1.0.0" },
            scope: "customer.detail",
          },
        } as CompiledExtensionCarrier,
        "tabs",
      ),
    ).toThrow(/requires 'plugmatica\.ui\.tabs@1\.0\.0'/);
  });
});
