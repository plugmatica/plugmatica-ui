import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionButton } from "./ActionButton";
import type { ActionDefinition } from "./ActionDefinition";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../../extensions";

describe("structured action metadata", () => {
  it("forwards compiler metadata to the canonical action, never onto the DOM", async () => {
    const keys: string[] = [];
    const invoke = vi.fn();
    const runtime: UiExtensionRuntime = {
      registerSurface: (surface) => {
        keys.push(surface.surfaceKey);
      },
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async (request) => ({
        status: "completed",
        execution: "owner",
        result: await request.execute(request.payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };
    const definition: ActionDefinition & CompiledExtensionCarrier = {
      key: "save",
      extension: "legacy.save",
      label: "Save",
      __pmExtension: {
        key: "compiled.owner.save",
        surface: "action",
        contract: { id: "plugmatica.ui.action", version: "1.0.0" },
        scope: "compiled.owner",
        operation: "click",
      },
    };
    render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <ActionButton definition={definition} onAction={invoke} />
      </UiExtensionRuntimeProvider>,
    );
    await waitFor(() => expect(keys).toContain("compiled.owner.save"));
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.hasAttribute("__pmExtension")).toBe(false);
    fireEvent.click(button);
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
  });
});
