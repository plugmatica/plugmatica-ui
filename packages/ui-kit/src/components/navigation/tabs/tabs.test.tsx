import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
  type UiExtensionSurfaceDescriptor,
} from "../../../extensions";
import type {
  UiExtensionResolveRequest,
  UiResolvedContribution,
} from "../../../extensions/types";
import { Tabs } from "./Tabs";

const items = [
  { label: "Tab 1", value: "tab1", content: "Content 1" },
  { label: "Tab 2", value: "tab2", content: "Content 2" },
];

function runtime({
  register = () => undefined,
  onOperation,
}: {
  register?: (descriptor: UiExtensionSurfaceDescriptor) => void;
  onOperation?: (request: {
    surface: string;
    surfaceKey: string;
    operation: string;
    payload: unknown;
  }) => void;
} = {}): UiExtensionRuntime {
  return {
    registerSurface: (descriptor) => {
      register(descriptor);
    },
    renderUi: () => null,
    async resolveUi<TContribution = unknown, TPayload = unknown>(
      request: UiExtensionResolveRequest<TPayload>,
    ): Promise<UiResolvedContribution<TContribution>[]> {
      const contributions =
        request.surface === "tabs" && request.point === "items"
          ? [
              {
                id: "test-tab-extension",
                extensionKey: "test-tab-extension",
                sourcePluginIdentifier: "test.plugin",
                order: 1000,
                contribution: {
                  key: "extension-tab",
                  label: "Extension",
                  render: () => "Extension content",
                },
              },
            ]
          : [];

      return contributions as unknown as UiResolvedContribution<TContribution>[];
    },
    runOperation: async ({ payload, execute, ...request }) => {
      onOperation?.({ ...request, payload });
      return {
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      };
    },
    emitEvent: async () => undefined,
    resolveProviders: async () => [],
  };
}

describe("Tabs Component", () => {
  it("renders correctly and switches tabs", async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="tab1" items={items} />);

    expect(screen.getByText("Content 1")).toBeVisible();
    expect(screen.queryByText("Content 2")).not.toBeInTheDocument();

    await user.click(screen.getByText("Tab 2"));

    expect(screen.queryByText("Content 1")).not.toBeInTheDocument();
    expect(screen.getByText("Content 2")).toBeVisible();
  });

  it("renders underline variant correctly", () => {
    render(<Tabs defaultValue="tab1" items={items} variant="underline" />);

    const list = screen.getByRole("tablist");
    expect(list).toHaveAttribute("data-variant", "underline");
  });

  it("owns vertical tab-list orientation and accessible naming", () => {
    render(
      <Tabs
        defaultValue="tab1"
        items={items}
        orientation="vertical"
        tabListAriaLabel="Account sections"
      />,
    );

    const list = screen.getByRole("tablist", { name: "Account sections" });
    expect(list).toHaveAttribute("data-orientation", "vertical");
  });

  it("uses the standard tabs surface for the styled component", async () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];
    const operation = vi.fn(async ({ payload, execute }) => execute(payload));
    const user = userEvent.setup();

    render(
      <UiExtensionRuntimeProvider
        runtime={runtime({
          register: (descriptor) => descriptors.push(descriptor),
          onOperation: operation,
        })}
      >
        <Tabs
          {...{
            __pmExtension: {
              key: "records.tabs",
              surface: "tabs",
              contract: { id: "plugmatica.ui.tabs", version: "1.0.0" },
              scope: null,
            },
          }}
          defaultValue="tab1"
          items={items}
        />
      </UiExtensionRuntimeProvider>,
    );

    expect(descriptors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          surface: "tabs",
          surfaceKey: "records.tabs",
          component: "Tabs",
        }),
      ]),
    );

    const extra = await screen.findByRole("tab", { name: "Extension" });
    await user.click(extra);

    await waitFor(() => {
      expect(operation).toHaveBeenCalledWith(
        expect.objectContaining({
          surface: "tabs",
          surfaceKey: "records.tabs",
          operation: "change",
          payload: { previous: "tab1", next: "extension-tab" },
        }),
      );
    });
    expect(screen.getByText("Extension content")).toBeVisible();
  });
});
