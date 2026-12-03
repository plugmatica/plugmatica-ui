import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../../extensions";
import type {
  UiExtensionResolveRequest,
  UiResolvedContribution,
} from "../../../extensions/types";
import { Dialog, type DialogActionContribution } from "./Dialog";

function TriggeredDialog() {
  return (
    <Dialog
      title="Dialog Title"
      description="Dialog Description"
      trigger={<button type="button">Open dialog</button>}
      footer={<button type="button">Last action</button>}
    >
      <button type="button">First action</button>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("renders title, description and footer", () => {
    render(
      <Dialog
        title="Dialog Title"
        description="Dialog Description"
        footer={<button>Confirm</button>}
        open
      >
        <div>Content</div>
      </Dialog>,
    );
    expect(screen.getByText("Dialog Title")).toBeInTheDocument();
    expect(screen.getByText("Dialog Description")).toBeInTheDocument();
    const describedBy = screen
      .getByRole("dialog")
      .getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent(
      "Dialog Description",
    );
    expect(screen.getByText("Confirm")).toBeInTheDocument();
  });

  it("gives headerless dialogs a Radix title without a visible header", () => {
    render(
      <Dialog open accessibleTitle="Search workflows">
        <button type="button">Search</button>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Search workflows" });
    expect(dialog.querySelector('[data-slot="dialog-title"]')).toHaveClass(
      "pm-dialog-accessible-title",
    );
    expect(dialog.querySelector('[data-slot="dialog-header"]')).toBeNull();
    expect(dialog).not.toHaveAttribute("data-has-header");
    expect(dialog).toHaveAttribute("data-has-close", "true");
    expect(dialog).not.toHaveAttribute("aria-describedby");
  });

  it("applies the public size contract to the content surface", () => {
    render(
      <Dialog title="Large dialog" size="lg" open>
        <div>Content</div>
      </Dialog>,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "lg");
    expect(screen.getByRole("dialog")).toHaveAttribute(
      "data-has-header",
      "true",
    );
  });

  it("calls onOpenChange when the close button is activated", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog title="Title" open onOpenChange={onOpenChange}>
        <div>Content</div>
      </Dialog>,
    );
    await user.click(screen.getByLabelText("Close"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders declared actions in their exact order with common translated labels", async () => {
    render(
      <Dialog
        extension="dialog.test.order"
        open
        title="Actions"
        actions={[
          { key: "cancel" },
          { key: "preview", label: "Preview", variant: "outlined" },
          { key: "save" },
          { key: "audit", label: "Audit trail" },
          { key: "delete" },
        ]}
      />,
    );
    // Resolve the async extension collection inside React act before asserting.
    await act(async () => {});
    // Radix portals Dialog.Content into document.body, outside render().container.
    const footer = screen
      .getByRole("dialog")
      .querySelector('[data-slot="dialog-footer"]');
    expect(footer).not.toBeNull();
    expect(
      within(footer as HTMLElement)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Cancel", "Preview", "Save", "Audit trail", "Delete"]);
    expect(screen.getByRole("dialog")).toHaveAttribute(
      "data-pm-extension-key",
      "dialog.test.order",
    );
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute(
      "data-pm-extension-key",
      "dialog.test.order.save",
    );
  });

  it("dispatches owner actions without implicitly dismissing, but Cancel requests dismissal", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="Actions"
        actions={[{ key: "cancel" }, { key: "save" }]}
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "save" }),
      expect.any(Object),
    );
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("closes an uncontrolled dialog on a semantic Cancel action", async () => {
    const user = userEvent.setup();
    render(
      <Dialog
        trigger={<button type="button">Open actions</button>}
        title="Actions"
        actions={[{ key: "cancel" }]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Open actions" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("holds stable hidden action anchors for contributed placement", async () => {
    const runtime: UiExtensionRuntime = {
      registerSurface: () => undefined,
      renderUi: () => null,
      async resolveUi<TContribution = unknown, TPayload = unknown>(
        request: UiExtensionResolveRequest<TPayload>,
      ): Promise<UiResolvedContribution<TContribution>[]> {
        const entries =
          request.surface === "dialog" && request.point === "actions"
            ? [
                {
                  id: "preview-contributor",
                  extensionKey: "extras.preview",
                  sourcePluginIdentifier: "extras",
                  order: 0,
                  contribution: {
                    key: "preview",
                    placement: { before: "save" },
                    render: () => (
                      <button type="button">Contributed preview</button>
                    ),
                  } satisfies DialogActionContribution,
                },
              ]
            : [];
        return entries as unknown as UiResolvedContribution<TContribution>[];
      },
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };
    render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <Dialog
          extension="dialog.test.contributions"
          open
          title="Contributions"
          actions={[{ key: "cancel" }, { key: "save", hidden: true }]}
        />
      </UiExtensionRuntimeProvider>,
    );
    await screen.findByRole("button", { name: "Contributed preview" });
    const footer = screen
      .getByRole("dialog")
      .querySelector('[data-slot="dialog-footer"]');
    expect(footer).not.toBeNull();
    expect(
      within(footer as HTMLElement)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Cancel", "Contributed preview"]);
  });

  it("guards all dismissal paths while an async action is pending", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    let complete!: () => void;
    const onAction = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    render(
      <Dialog
        open
        title="Pending"
        onOpenChange={onOpenChange}
        actions={[{ key: "cancel" }, { key: "save" }]}
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
    await act(async () => {
      complete();
    });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled(),
    );
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("allows explicit Cancel overrides but rejects duplicate action keys", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        title="Override"
        open
        onOpenChange={onOpenChange}
        actions={[{ key: "cancel", dismiss: false }]}
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(() =>
      render(
        <Dialog
          title="Invalid"
          open
          actions={[{ key: "save" }, { key: "save" }]}
        />,
      ),
    ).toThrow(/duplicate action key/);
  });

  it("rejects conflicting footer modes and unlabelled custom action keys", () => {
    expect(() =>
      render(
        <Dialog
          title="Invalid"
          open
          footer={<span>Legacy</span>}
          actions={[{ key: "save" }]}
        />,
      ),
    ).toThrow(/mutually exclusive/);
    expect(() =>
      render(<Dialog title="Invalid" open actions={[{ key: "preview" }]} />),
    ).toThrow(/requires a label/);
  });

  it("moves focus inside, traps modal tab focus, closes with Escape and restores the trigger", async () => {
    const user = userEvent.setup();
    render(<TriggeredDialog />);
    const trigger = screen.getByRole("button", { name: "Open dialog" });
    trigger.focus();
    await user.click(trigger);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole("dialog")).toContainElement(
      document.activeElement as HTMLElement,
    );

    for (let index = 0; index < 5; index += 1) {
      await user.tab();
      expect(screen.getByRole("dialog")).toContainElement(
        document.activeElement as HTMLElement,
      );
    }

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe("Dialog overlay acceptance scenarios (mounted Radix)", () => {
  it("keeps a busy dialog open on Escape and disables its close button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open
        busy
        onOpenChange={onOpenChange}
        title="Saving"
        actions={[{ key: "cancel" }, { key: "save" }]}
      >
        <div>Do not dismiss this operation</div>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("renders a body and full action footer for long review content", async () => {
    render(
      <Dialog
        open
        title="Review"
        accessibleTitle="Review workflow"
        actions={[{ key: "cancel" }, { key: "save" }]}
      >
        <div>Long review</div>
      </Dialog>,
    );
    await act(async () => {});
    const modal = screen.getByRole("dialog", { name: "Review" });
    expect(modal.querySelector('[data-slot="dialog-body"]')).toHaveTextContent(
      "Long review",
    );
    const footer = modal.querySelector('[data-slot="dialog-footer"]');
    expect(within(footer as HTMLElement).getAllByRole("button")).toHaveLength(
      2,
    );
  });
});
