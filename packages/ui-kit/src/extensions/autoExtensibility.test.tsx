import {
  standardExtensionSurfaces,
  type StandardExtensionSurfaceName,
} from "@plugmatica/semantic-contracts";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import * as HostUiKit from "../host";
import * as UiKit from "../index";
import * as SemanticUiKit from "../semantic";
import { Form } from "../components/form";
import { CardPrimitive } from "../components/surfaces/card/Card";
import { Button } from "../components/ui/button";
import type { CompiledExtensionCarrier } from "./compiledMetadata";
import { UiExtensionRuntimeProvider } from "./runtime";
import type {
  UiExtensionResolveRequest,
  UiExtensionRuntime,
  UiExtensionSurfaceDescriptor,
  UiResolvedContribution,
} from "./types";

function compiled(
  surface: StandardExtensionSurfaceName,
  key: string,
  scope: string | null = null,
): CompiledExtensionCarrier {
  return {
    __pmExtension: {
      key,
      surface,
      contract: { ...standardExtensionSurfaces[surface].contract },
      scope,
    },
  };
}

function Harness({
  onSubmit,
}: {
  onSubmit: (values: { name: string }) => void;
}) {
  const form = useForm({ defaultValues: { name: "" } });
  return (
    <Form
      {...compiled("form", "records.editor")}
      form={form}
      onSubmit={onSubmit}
    >
      <Form.Fields>
        <Form.Input
          {...compiled("field", "records.editor.name", "records.editor")}
          name="name"
          label="Name"
        />
      </Form.Fields>
      <Form.Actions>
        <Button
          {...compiled("action", "records.editor.save", "records.editor")}
          type="submit"
        >
          Save
        </Button>
      </Form.Actions>
    </Form>
  );
}

function PrimitiveCardHarness() {
  const form = useForm({ defaultValues: { name: "" } });

  return (
    <Form
      {...compiled("form", "records.editor")}
      form={form}
      onSubmit={() => undefined}
    >
      <CardPrimitive>
        <Button
          {...compiled("action", "records.editor.save", "records.editor")}
        >
          Save
        </Button>
      </CardPrimitive>
    </Form>
  );
}

function runtime(
  register: (descriptor: UiExtensionSurfaceDescriptor) => void,
): UiExtensionRuntime {
  return {
    registerSurface: (descriptor) => {
      register(descriptor);
    },
    renderUi: () => null,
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

describe("automatic UI-kit extensibility", () => {
  it("registers normal Form, field and Button surfaces from compiler metadata", async () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];
    const onSubmit = vi.fn();
    render(
      <UiExtensionRuntimeProvider
        runtime={runtime((descriptor) => descriptors.push(descriptor))}
      >
        <Harness onSubmit={onSubmit} />
      </UiExtensionRuntimeProvider>,
    );

    expect(
      descriptors.map(
        (descriptor) => `${descriptor.surface}:${descriptor.surfaceKey}`,
      ),
    ).toEqual(
      expect.arrayContaining([
        "form:records.editor",
        "field:records.editor.name",
        "action:records.editor.save",
      ]),
    );

    await userEvent.type(screen.getByLabelText("Name"), "Example");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith(
      { name: "Example" },
      expect.anything(),
    );
  });

  it("keeps field-name and compiled-action anchors distinct in ordered Form collections", async () => {
    const extensionRuntime: UiExtensionRuntime = {
      ...runtime(() => undefined),
      resolveUi: async <TContribution,>({
        point,
      }: UiExtensionResolveRequest): Promise<
        UiResolvedContribution<TContribution>[]
      > =>
        point === "fields" || point === "actions"
          ? ([
              {
                id: `extra-${point}`,
                extensionKey: `extra.${point}`,
                sourcePluginIdentifier: "test.extender",
                order: 0,
                contribution: {
                  key: `extra-${point}`,
                  placement: { after: point === "fields" ? "name" : "save" },
                  render: () => (
                    <span data-testid={`extra-${point}`}>Added</span>
                  ),
                },
              },
            ] as UiResolvedContribution<TContribution>[])
          : [],
    };
    const { container } = render(
      <UiExtensionRuntimeProvider runtime={extensionRuntime}>
        <Harness onSubmit={() => undefined} />
      </UiExtensionRuntimeProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("extra-fields")).toBeInTheDocument();
      expect(screen.getByTestId("extra-actions")).toBeInTheDocument();
    });
    expect(container.querySelector(".pm-form-fields")?.lastElementChild).toBe(
      screen.getByTestId("extra-fields"),
    );
    expect(container.querySelector(".pm-form-actions")?.lastElementChild).toBe(
      screen.getByTestId("extra-actions"),
    );
  });

  it("uses a presentational primitive for private implementation while semantic descendants keep the parent scope", () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];

    render(
      <UiExtensionRuntimeProvider
        runtime={runtime((descriptor) => descriptors.push(descriptor))}
      >
        <PrimitiveCardHarness />
      </UiExtensionRuntimeProvider>,
    );

    expect(
      descriptors.map(
        (descriptor) => `${descriptor.surface}:${descriptor.surfaceKey}`,
      ),
    ).toEqual(
      expect.arrayContaining([
        "form:records.editor",
        "action:records.editor.save",
      ]),
    );
    expect(descriptors).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ surface: "card" })]),
    );
  });

  it("exposes only the narrow first-party semantic bridge from the companion entrypoint", () => {
    expect("useSemanticExtension" in SemanticUiKit).toBe(true);
    expect("resolveSemanticComponentRuntime" in SemanticUiKit).toBe(true);
    expect("ExtensionOwnerProvider" in SemanticUiKit).toBe(true);

    for (const internalName of [
      "useExtensionSurface",
      "useExtensionOperation",
      "useExtensionContributions",
      "useExtensionCollection",
      "UiExtensionRuntimeProvider",
    ]) {
      expect(internalName in SemanticUiKit).toBe(false);
    }
  });

  it("keeps lifecycle hooks and semantic factories internal to both package entrypoints", () => {
    expect("UiExtensionRuntimeProvider" in HostUiKit).toBe(true);
    expect("useUiExtensionRuntime" in HostUiKit).toBe(true);
    expect("ExtensionBoundary" in HostUiKit).toBe(true);

    for (const internalName of [
      "createSemanticButton",
      "useSemanticExtension",
      "useExtensionSurface",
      "useExtensionOperation",
      "useExtensionContributions",
      "useExtensionCollection",
    ]) {
      expect(internalName in UiKit).toBe(false);
      expect(internalName in HostUiKit).toBe(false);
    }
  });

  it("keeps presentational primitives package-internal", () => {
    for (const internalName of [
      "ButtonPrimitive",
      "ButtonVisualProps",
      "CardPrimitive",
      "CardVisualProps",
      "GridPrimitive",
      "GridPrimitiveProps",
      "PanelPrimitive",
      "PanelVisualProps",
    ]) {
      expect(internalName in UiKit).toBe(false);
      expect(internalName in HostUiKit).toBe(false);
    }

    for (const publicName of [
      "Button",
      "Card",
      "Grid",
      "Panel",
      "DataTable",
      "Tabs",
      "Form",
    ]) {
      expect(publicName in UiKit).toBe(true);
    }
  });

  it("does not expose factories or Extensible component variants from the normal package API", () => {
    expect("createExtensibleButton" in UiKit).toBe(false);
    expect("createExtensibleCard" in UiKit).toBe(false);
    expect("ExtensiblePanel" in UiKit).toBe(false);
    expect("ExtensibleTabs" in UiKit).toBe(false);
    expect("ExtensibleDataTable" in UiKit).toBe(false);
    expect("useSemanticExtension" in UiKit).toBe(false);
    expect("useExtensionSurface" in UiKit).toBe(false);
    expect("useExtensionOperation" in UiKit).toBe(false);
    expect("useExtensionContributions" in UiKit).toBe(false);
  });

  it("executes action even when the button has no public extension surface", async () => {
    const action = vi.fn(async () => "done");
    const onActionResult = vi.fn();

    render(
      <Button action={action} onActionResult={onActionResult}>
        Run
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(action).toHaveBeenCalledTimes(1);
    expect(onActionResult).toHaveBeenCalledWith("done");
  });

  it("does not execute the same owner handler twice when action and onClick share a function", async () => {
    const owner = vi.fn(async () => undefined);

    render(
      <UiExtensionRuntimeProvider runtime={runtime(() => undefined)}>
        <Button
          {...compiled("action", "records.refresh")}
          action={owner}
          onClick={owner}
        >
          Refresh
        </Button>
      </UiExtensionRuntimeProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(owner).toHaveBeenCalledTimes(1);
  });

  it("rejects a second click while an async owner action is still running", async () => {
    let release: (() => void) | undefined;
    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );

    render(
      <UiExtensionRuntimeProvider runtime={runtime(() => undefined)}>
        <Button {...compiled("action", "records.save")} action={action}>
          Save
        </Button>
      </UiExtensionRuntimeProvider>,
    );

    const button = screen.getByRole("button", { name: "Save" });
    button.click();
    button.click();
    expect(action).toHaveBeenCalledTimes(1);

    release?.();
  });
});
