import {
  standardExtensionSurfaces,
  type StandardExtensionSurfaceName,
} from "@plugmatica/semantic-contracts";
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { DataTable } from "../components/data-display/DataTable";
import { ExtensionBoundary } from "../components/extension-host";
import { Form } from "../components/form";
import { Stack } from "../components/layout/stack";
import { Tabs } from "../components/navigation/tabs";
import { Card } from "../components/surfaces/card";
import { Panel, PanelPrimitive } from "../components/surfaces/panel/Panel";
import { SettingsSection } from "../components/surfaces/settings-section";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import type { CompiledExtensionCarrier } from "./compiledMetadata";
import { useExtensionOwner } from "./namespace";
import { UiExtensionRuntimeProvider } from "./runtime";
import type {
  UiExtensionOperationRequest,
  UiExtensionRuntime,
  UiExtensionSurfaceDescriptor,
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

function OwnerProbe() {
  const owner = useExtensionOwner();
  return (
    <span data-testid="extension-owner">{owner?.surfaceKey ?? "none"}</span>
  );
}

function SemanticHarness() {
  const form = useForm({ defaultValues: { email: "" } });
  const columns = React.useMemo(
    () => [{ accessorKey: "name", header: "Name" }],
    [],
  );

  return (
    <Form
      {...compiled("form", "customer.detail.form")}
      form={form}
      onSubmit={() => undefined}
    >
      <Form.Input
        {...compiled(
          "field",
          "customer.detail.form.email",
          "customer.detail.form",
        )}
        name="email"
        label="Email"
      />
      <Card
        {...compiled(
          "card",
          "customer.detail.form.summary",
          "customer.detail.form",
        )}
        title="Summary"
      >
        <OwnerProbe />
        <Stack>
          <Skeleton data-testid="presentational-skeleton" />
          <Button
            {...compiled(
              "action",
              "customer.detail.form.summary.save",
              "customer.detail.form.summary",
            )}
          >
            Save
          </Button>
        </Stack>
      </Card>
      <Tabs
        {...compiled(
          "tabs",
          "customer.detail.form.tabs",
          "customer.detail.form",
        )}
        defaultValue="details"
        items={[
          { value: "details", label: "Details", content: "Details body" },
        ]}
      />
      <DataTable
        {...compiled(
          "table",
          "customer.detail.form.table",
          "customer.detail.form",
        )}
        columns={columns}
        data={[{ name: "Alice" }]}
      />
      <Panel
        {...compiled(
          "panel",
          "customer.detail.form.panel",
          "customer.detail.form",
        )}
        title="Panel"
      >
        Panel body
      </Panel>
      <SettingsSection
        {...compiled(
          "settings_section",
          "customer.detail.form.settings",
          "customer.detail.form",
        )}
        title="Settings"
      >
        Settings body
      </SettingsSection>
      <Form.Wizard
        {...compiled(
          "wizard",
          "customer.detail.form.wizard",
          "customer.detail.form",
        )}
      >
        <Form.Step stepKey="one" title="One">
          Step one
        </Form.Step>
      </Form.Wizard>
    </Form>
  );
}

function makeRuntime(
  descriptors: UiExtensionSurfaceDescriptor[],
  operations: UiExtensionOperationRequest[],
): UiExtensionRuntime {
  return {
    ownerPluginIdentifier: "plugmatica.customer",
    registerSurface: (descriptor) => {
      descriptors.push(descriptor);
    },
    renderUi: (request) =>
      request.surface === "card" && request.point === "middle.center" ? (
        <span data-testid="card-contribution">Injected card content</span>
      ) : null,
    resolveUi: async () => [],
    runOperation: async (request) => {
      operations.push(request as UiExtensionOperationRequest);
      return {
        status: "completed",
        execution: "owner",
        result: await request.execute(request.payload),
      };
    },
    emitEvent: async () => undefined,
    resolveProviders: async () => [],
  };
}

describe("semantic extension components", () => {
  it("registers standard semantic surfaces while presentation primitives only inherit context", async () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];
    const operations: UiExtensionOperationRequest[] = [];

    const { container } = render(
      <UiExtensionRuntimeProvider
        runtime={makeRuntime(descriptors, operations)}
      >
        <SemanticHarness />
      </UiExtensionRuntimeProvider>,
    );

    const bySurface = new Map(
      descriptors.map((descriptor) => [descriptor.surface, descriptor]),
    );

    expect(bySurface.get("card")?.operations).toEqual([]);
    expect(bySurface.get("panel")?.operations).toEqual(["open", "close"]);
    expect(bySurface.get("tabs")?.operations).toEqual(["change"]);
    expect(bySurface.get("form")?.operations).toEqual(["submit", "reset"]);
    expect(bySurface.get("table")?.operations).toEqual([
      "refresh",
      "export",
      "row.select",
      "sort.change",
      "filter.change",
      "pagination.change",
    ]);
    expect(bySurface.get("wizard")?.operations).toEqual([
      "next",
      "previous",
      "finish",
      "cancel",
    ]);
    expect(bySurface.get("settings_section")?.operations).toEqual([
      "save",
      "reset",
    ]);
    expect(bySurface.get("panel")?.points.map((point) => point.key)).toEqual([
      "top.left",
      "top.center",
      "top.right",
      "middle.left",
      "middle.center",
      "middle.right",
      "bottom.left",
      "bottom.center",
      "bottom.right",
    ]);
    expect(
      bySurface.get("settings_section")?.points.map((point) => point.key),
    ).toEqual(
      expect.arrayContaining([
        "items.before",
        "items",
        "items.after",
        "actions",
      ]),
    );

    expect(descriptors.map((descriptor) => descriptor.surfaceKey)).toEqual(
      expect.arrayContaining([
        "customer.detail.form",
        "customer.detail.form.email",
        "customer.detail.form.summary",
        "customer.detail.form.summary.save",
        "customer.detail.form.tabs",
        "customer.detail.form.table",
        "customer.detail.form.panel",
        "customer.detail.form.settings",
        "customer.detail.form.wizard",
      ]),
    );
    expect(descriptors).toHaveLength(9);
    expect(
      container
        .querySelector('[data-pm-extension-key="customer.detail.form"]')
        ?.getAttribute("data-pm-extension-target-plugin"),
    ).toBe("plugmatica.customer");
    expect(screen.getByTestId("presentational-skeleton")).toBeInTheDocument();
    expect(screen.getByTestId("extension-owner")).toHaveTextContent(
      "customer.detail.form.summary",
    );
    expect(screen.getByTestId("card-contribution")).toHaveTextContent(
      "Injected card content",
    );
    expect(
      container.querySelector(
        '[data-pm-extension-key="customer.detail.form.panel"]',
      ),
    ).toBeInstanceOf(HTMLElement);
    expect(
      container.querySelector(
        '[data-pm-extension-key="customer.detail.form.settings"]',
      ),
    ).toBeInstanceOf(HTMLElement);
  });

  it("isolates extension rendering failures at the existing ExtensionBoundary", () => {
    const failure = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    function Broken(): never {
      throw new Error("contribution failed");
    }

    render(
      <ExtensionBoundary fallback={({ error }) => <span>{error.message}</span>}>
        <Broken />
      </ExtensionBoundary>,
    );

    expect(screen.getByText("contribution failed")).toBeInTheDocument();
    failure.mockRestore();
  });

  it("does not register semantic surfaces for presentational primitives", () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];
    const operations: UiExtensionOperationRequest[] = [];
    const { container } = render(
      <UiExtensionRuntimeProvider
        runtime={makeRuntime(descriptors, operations)}
      >
        <PanelPrimitive>Private implementation content</PanelPrimitive>
      </UiExtensionRuntimeProvider>,
    );

    expect(descriptors).toHaveLength(0);
    expect(container.querySelector("[data-pm-extension-surface]")).toBeNull();
  });
});
