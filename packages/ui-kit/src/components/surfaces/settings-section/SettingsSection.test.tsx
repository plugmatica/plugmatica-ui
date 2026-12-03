import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { Form, Panel } from "../../../index";
import { DemoExtensionHost } from "../../../demo-support/DemoExtensionHost";
import * as React from "react";
import { useForm } from "react-hook-form";

import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SettingsSection } from "./SettingsSection";

describe("SettingsSection", () => {
  it("shows loading only on the operation that is currently running", async () => {
    const user = userEvent.setup();
    let releaseReset: (() => void) | undefined;
    const onReset = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          releaseReset = resolve;
        }),
    );

    render(
      <SettingsSection
        extension="settings.connection"
        title="Connection"
        dirty
        onReset={onReset}
        onSave={vi.fn()}
      >
        Settings body
      </SettingsSection>,
    );

    const reset = screen.getByRole("button", { name: "Reset" });
    const save = screen.getByRole("button", { name: "Save" });

    await user.click(reset);

    await waitFor(() => expect(reset).toHaveAttribute("data-loading", ""));
    expect(save).not.toHaveAttribute("data-loading");
    expect(save).toBeDisabled();

    releaseReset?.();
    await waitFor(() => expect(reset).not.toHaveAttribute("data-loading"));
  });

  it("does not enter the save operation when validation fails", async () => {
    const user = userEvent.setup();
    const validate = vi.fn(() => false);
    const onSave = vi.fn();

    render(
      <SettingsSection
        extension="settings.connection"
        title="Connection"
        dirty
        validate={validate}
        onSave={onSave}
      >
        Settings body
      </SettingsSection>,
    );

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(validate).toHaveBeenCalledTimes(1));
    expect(onSave).not.toHaveBeenCalled();
  });
});
describe("component interaction regressions", () => {
  it("validates and guards settings saves, displays failure, and retries", async () => {
    let release: ((value: unknown) => void) | undefined;
    const save = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            release = resolve;
          }),
      )
      .mockRejectedValueOnce(new Error("Settings offline"))
      .mockResolvedValue(undefined);
    const validate = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValue(true);
    render(
      <SettingsSection title="Settings" dirty validate={validate} onSave={save}>
        Fields
      </SettingsSection>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(save).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await act(async () => release?.(undefined));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Settings offline",
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(save).toHaveBeenCalledTimes(3);
  });

  it("enters settings save lifecycle from native form submission", async () => {
    const operations: string[] = [];
    const save = vi.fn();
    function Harness() {
      const form = useForm({ defaultValues: { name: "Ready" } });
      return (
        <Form form={form} onSubmit={save}>
          <DemoExtensionHost
            surface="settings_section"
            runtime={{
              runOperation: async ({ operation, payload, execute }) => {
                operations.push(operation);
                return {
                  status: "completed",
                  execution: "owner",
                  result: await execute(payload),
                };
              },
            }}
          >
            <SettingsSection onSave={save} validate={() => form.trigger()}>
              <Form.Input name="name" label="Name" />
            </SettingsSection>
          </DemoExtensionHost>
        </Form>
      );
    }
    render(<Harness />);
    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(operations).toEqual(["save"]);
  });

  it("renders no settings footer without actions and reopens a closed Panel", async () => {
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <>
          <SettingsSection title="Immediate">Content</SettingsSection>
          <Panel title="Details" open={open} onOpenChange={setOpen}>
            Panel content
          </Panel>
        </>
      );
    }
    const { container } = render(<Harness />);
    expect(
      container.querySelector('.pm-settings-section [data-slot="card-footer"]'),
    ).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Panel content")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByText("Panel content")).toBeInTheDocument();
  });
});

// QW-06: ordered footer actions share the canonical Button model while save
// and reset retain the existing settings_section operation lifecycle.
describe("SettingsSection ordered actions", () => {
  it("renders mixed actions in declared order and dispatches known operations", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onReset = vi.fn();
    const onAction = vi.fn();
    const { container } = render(
      <SettingsSection
        extension="settings.ordered"
        dirty
        title="Ordered settings"
        actions={[
          { key: "reset" },
          { key: "preview", label: "Preview" },
          { key: "save" },
          { key: "audit", label: "Audit trail", variant: "outlined" },
        ]}
        onSave={onSave}
        onReset={onReset}
        onAction={onAction}
      >
        Fields
      </SettingsSection>,
    );
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(footer).not.toBeNull();
    expect(
      Array.from(footer!.querySelectorAll("button")).map(
        (button) => button.textContent,
      ),
    ).toEqual(["Reset", "Preview", "Save", "Audit trail"]);
    expect(screen.getByRole("button", { name: "Preview" })).toHaveAttribute(
      "data-pm-extension-key",
      "settings.ordered.preview",
    );
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute(
      "data-pm-extension-key",
      "settings.ordered.save",
    );
    await user.click(screen.getByRole("button", { name: "Preview" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "preview" }),
      expect.anything(),
    );
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(onReset).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("does not insert Save or Reset in explicit mode, but preserves Form submit", async () => {
    const save = vi.fn();
    function Harness() {
      const form = useForm({ defaultValues: { title: "Hello" } });
      return (
        <Form form={form} onSubmit={save}>
          <SettingsSection
            actions={[{ key: "preview", label: "Preview" }]}
            onAction={() => undefined}
            onSave={save}
          >
            <Form.Input name="title" label="Title" />
          </SettingsSection>
        </Form>
      );
    }
    render(<Harness />);
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
    fireEvent.submit(screen.getByLabelText("Title").closest("form")!);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  });

  it("keeps hidden action anchors for contributed placement", async () => {
    const { UiExtensionRuntimeProvider } = await import(
      "../../../extensions/runtime"
    );
    const runtime = {
      registerSurface: () => undefined,
      renderUi: () => null,
      resolveUi: async () => [
        {
          id: "preview.added",
          extensionKey: "preview.added",
          sourcePluginIdentifier: "third.party",
          order: 1000,
          contribution: {
            key: "preview.added",
            placement: { after: "save" },
            render: () => <button type="button">Contributed preview</button>,
          },
        },
      ],
      runOperation: async ({
        payload,
        execute,
      }: {
        payload: unknown;
        execute: (value: unknown) => Promise<unknown>;
      }) => ({
        status: "completed" as const,
        execution: "owner" as const,
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    } as unknown as import("../../../extensions/types").UiExtensionRuntime;
    const { container } = render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <SettingsSection
          extension="settings.extended"
          actions={[
            { key: "reset", hidden: true },
            { key: "save", hidden: true },
            { key: "preview", label: "Preview" },
          ]}
          onAction={() => undefined}
          onSave={vi.fn()}
          onReset={vi.fn()}
        />
      </UiExtensionRuntimeProvider>,
    );
    await screen.findByRole("button", { name: "Contributed preview" });
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(footer).not.toBeNull();
    expect(
      Array.from(footer!.querySelectorAll("button")).map(
        (button) => button.textContent,
      ),
    ).toEqual(["Contributed preview", "Preview"]);
  });

  it("single-flights async custom actions with save and reports failures", async () => {
    let finish!: () => void;
    const onAction = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const onSave = vi.fn();
    render(
      <SettingsSection
        dirty
        actions={[{ key: "preview", label: "Preview" }, { key: "save" }]}
        onAction={onAction}
        onSave={onSave}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await act(async () => {
      finish();
    });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled(),
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  });

  it("keeps legacy React JSX actions ahead of implicit Reset and Save", () => {
    const { container } = render(
      <SettingsSection
        dirty
        onReset={vi.fn()}
        onSave={vi.fn()}
        actions={<button type="button">Legacy extra</button>}
      />,
    );
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(footer).not.toBeNull();
    expect(
      Array.from(footer!.querySelectorAll("button")).map(
        (button) => button.textContent,
      ),
    ).toEqual(["Legacy extra", "Reset", "Save"]);
  });

  it("rejects duplicate keys and missing labels, and respects disabled/dirty policy", () => {
    expect(() =>
      render(<SettingsSection actions={[{ key: "save" }, { key: "save" }]} />),
    ).toThrow(/duplicate action key/);
    expect(() =>
      render(<SettingsSection actions={[{ key: "preview" }]} />),
    ).toThrow(/requires a label/);
    render(
      <SettingsSection
        dirty={false}
        onSave={vi.fn()}
        onReset={vi.fn()}
        actions={[{ key: "reset" }, { key: "save" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});

describe("SettingsSection compatibility and custom-action recovery", () => {
  it("retains legacy arrays of authored JSX controls before Save/Reset", () => {
    const { container } = render(
      <SettingsSection
        dirty
        onReset={vi.fn()}
        onSave={vi.fn()}
        actions={[
          <button key="first" type="button">
            First extra
          </button>,
          <button key="second" type="button">
            Second extra
          </button>,
        ]}
      />,
    );
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(footer).not.toBeNull();
    expect(
      Array.from(footer!.querySelectorAll("button")).map(
        (button) => button.textContent,
      ),
    ).toEqual(["First extra", "Second extra", "Reset", "Save"]);
  });

  it("reports custom-action failures, keeps the form draft, and permits retry", async () => {
    const onError = vi.fn();
    const onAction = vi
      .fn()
      .mockRejectedValueOnce(new Error("Preview unavailable"))
      .mockResolvedValue(undefined);
    render(
      <SettingsSection
        dirty
        onError={onError}
        onAction={onAction}
        actions={[{ key: "preview", label: "Preview" }]}
      >
        Draft remains
      </SettingsSection>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Preview unavailable",
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Draft remains")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Preview" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(onAction).toHaveBeenCalledTimes(2);
  });
});

describe("SettingsSection empty legacy actions", () => {
  it("retains save/reset when a legacy JSX action array becomes empty", () => {
    const extra: React.ReactNode[] = [];
    render(
      <SettingsSection
        actions={extra}
        onSave={vi.fn()}
        onReset={vi.fn()}
        dirty
      />,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
});

// preserve numeric React title nodes and narrow structured actions.
describe("SettingsSection rendering and layout regressions", () => {
  it("renders the numeric title zero rather than omitting the section heading", () => {
    render(
      <SettingsSection title={0}>Zero is a valid heading</SettingsSection>,
    );
    expect(screen.getByRole("heading", { name: "0" })).toBeInTheDocument();
  });

  it("announces pending state and preserves declared action order", async () => {
    const { container, rerender } = render(
      <SettingsSection
        title="Actions"
        pending
        actions={[{ key: "save" }, { key: "custom", label: "Audit" }]}
        onSave={vi.fn()}
        onAction={vi.fn()}
        dirty
      >
        Editor
      </SettingsSection>,
    );
    expect(container.querySelector(".pm-settings-section")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(
      Array.from(container.querySelectorAll(".pm-card-footer button")).map(
        (button) => button.textContent,
      ),
    ).toEqual(["Save", "Audit"]);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Audit" })).toBeDisabled();
    rerender(
      <SettingsSection
        title="Actions"
        pending={false}
        actions={[{ key: "save" }, { key: "custom", label: "Audit" }]}
        onSave={vi.fn()}
        onAction={vi.fn()}
        dirty
      >
        Editor
      </SettingsSection>,
    );
    expect(container.querySelector(".pm-settings-section")).not.toHaveAttribute(
      "aria-busy",
    );
    expect(screen.getByRole("button", { name: "Audit" })).toBeEnabled();
  });
});
