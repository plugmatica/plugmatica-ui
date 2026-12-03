import assert from "node:assert/strict";
import { test } from "vitest";
import {
  rowActionCondition,
  validateRowActions,
  visibleRowActions,
} from "./rowActionModel";
import * as React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../../extensions";
import { Button } from "../../ui/button/Button";
import { Dialog } from "../../overlay/dialog/Dialog";
import { DataTable } from "./DataTable";

const columns = [{ accessorKey: "name", header: "Name" }];
const rows = [
  { id: "a", name: "Alpha", enabled: true },
  { id: "b", name: "Beta", enabled: false },
];
const getRowId = (row: (typeof rows)[number]) => row.id;
const tableProps = {
  columns,
  data: rows,
  getRowId,
  hideToolbar: true,
  hidePagination: true,
};

describe("declarative DataTable row actions", () => {
  it("uses common labels and one owner/menu keyboard path", async () => {
    const user = userEvent.setup();
    const edit = vi.fn();
    render(
      <DataTable
        {...tableProps}
        rowActionsMode="menu"
        rowActions={[
          { key: "edit", onSelect: edit },
          { key: "disable", hidden: (row) => !row.enabled, onSelect: () => {} },
          { key: "enable", hidden: (row) => row.enabled, onSelect: () => {} },
        ]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Actions for row a" });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    const menu = await screen.findByRole("menu");
    expect(
      within(menu).getByRole("menuitem", { name: "Edit" }),
    ).toBeInTheDocument();
    expect(within(menu).queryByRole("menuitem", { name: "Enable" })).toBeNull();
    await user.keyboard("{Home}{Enter}");
    await waitFor(() => expect(edit).toHaveBeenCalledTimes(1));
    expect(edit.mock.calls[0][0]).toEqual(rows[0]);
    await waitFor(() => expect(trigger).toHaveFocus());
  });
  it("restores outside clicks after a row action opens and closes a modal editor", async () => {
    const user = userEvent.setup();
    const outsideAction = vi.fn();
    function RowEditor() {
      const [editing, setEditing] = React.useState(false);
      return (
        <>
          <button type="button" onClick={outsideAction}>
            Sidebar action
          </button>
          <DataTable
            {...tableProps}
            data={[rows[0]]}
            rowActionsMode="menu"
            rowActions={[{ key: "edit", onSelect: () => setEditing(true) }]}
          />
          <Dialog title="Edit user" open={editing} onOpenChange={setEditing}>
            <div>Editor content</div>
          </Dialog>
        </>
      );
    }
    render(<RowEditor />);

    await user.click(screen.getByRole("button", { name: "Actions for row a" }));
    const menu = await screen.findByRole("menu");
    // A row menu is not a modal: the editor it launches owns the modal lock.
    // This assertion detects a regression even if jsdom skips exit animations.
    expect(document.body.style.pointerEvents).not.toBe("none");
    await user.click(within(menu).getByRole("menuitem", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog", { name: "Edit user" });
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(document.body.style.pointerEvents).not.toBe("none"),
    );
    await user.click(screen.getByRole("button", { name: "Sidebar action" }));
    expect(outsideAction).toHaveBeenCalledTimes(1);
  });
  it("does not allocate an action column when every command is hidden", () => {
    const { container } = render(
      <DataTable
        {...tableProps}
        rowActions={[{ key: "edit", hidden: true, onSelect: () => {} }]}
      />,
    );
    expect(
      container.querySelector('[data-column-id="__pm_extension_row_actions"]'),
    ).toBeNull();
  });
  it("keeps one synchronous per-record lock even when rows are reordered", async () => {
    let finish!: () => void;
    const write = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const save = vi.fn((row: (typeof rows)[number]) =>
      row.id === "a" ? write : Promise.resolve(),
    );
    const actions = [
      { key: "edit" as const, onSelect: save },
      { key: "disable" as const, onSelect: save },
    ];
    const { rerender } = render(
      <DataTable {...tableProps} rowActions={actions} />,
    );
    const alpha = screen.getByText("Alpha").closest("tr")!;
    fireEvent.click(within(alpha).getByRole("button", { name: "Edit" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(
      within(alpha).getByRole("button", { name: "Disable" }),
    ).toBeDisabled();
    rerender(
      <DataTable
        {...tableProps}
        data={[rows[1], rows[0]]}
        rowActions={actions}
      />,
    );
    const reordered = screen.getByText("Alpha").closest("tr")!;
    expect(
      within(reordered).getByRole("button", { name: "Edit" }),
    ).toBeDisabled();
    fireEvent.click(
      within(screen.getByText("Beta").closest("tr")!).getByRole("button", {
        name: "Edit",
      }),
    );
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    await act(async () => {
      finish();
      await write;
    });
    await waitFor(() =>
      expect(
        within(screen.getByText("Alpha").closest("tr")!).getByRole("button", {
          name: "Edit",
        }),
      ).toBeEnabled(),
    );
  });
  it("contains rejected handlers and notifier failures, showing safe feedback", async () => {
    const error = new Error("private transport details");
    const onError = vi.fn(async () => {
      throw new Error("notifier also failed");
    });
    render(
      <DataTable
        {...tableProps}
        data={[rows[0]]}
        onRowActionError={onError}
        rowActions={[
          {
            key: "edit",
            onSelect: async () => {
              throw error;
            },
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    await waitFor(() =>
      expect(onError).toHaveBeenCalledWith(
        error,
        expect.objectContaining({ key: "edit" }),
        rows[0],
      ),
    );
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("private transport details")).toBeNull();
    expect(screen.getByRole("button", { name: "Edit" })).toBeEnabled();
  });
  it("composes declarative, legacy, and runtime extension actions in one menu", async () => {
    const user = userEvent.setup();
    const operations: string[] = [];
    const runtime: UiExtensionRuntime = {
      registerSurface: () => {},
      renderUi: (request) =>
        request.surface === "table" && request.point === "row.actions" ? (
          <Button>Extension action</Button>
        ) : null,
      resolveUi: async () => [],
      runOperation: async ({ operation, payload, execute }) => {
        operations.push(operation);
        return {
          status: "completed",
          execution: "owner",
          result: await execute(payload),
        };
      },
      emitEvent: async () => {},
      resolveProviders: async () => [],
    };
    const action = {
      key: "edit" as const,
      onSelect: vi.fn(),
      __pmExtension: {
        key: "records.legacy.edit",
        surface: "action" as const,
        scope: "records.table",
        operation: "click",
        contract: { id: "plugmatica.ui.action", version: "1.0.0" },
      },
    };
    render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <DataTable
          {...tableProps}
          data={[rows[0]]}
          {...{
            __pmExtension: {
              key: "records.table",
              surface: "table",
              contract: { id: "plugmatica.ui.table", version: "1.0.0" },
              scope: null,
            },
          }}
          rowActionsMode="menu"
          rowActions={[action]}
          renderRowActions={() => <Button>Legacy action</Button>}
        />
      </UiExtensionRuntimeProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Actions for row a" }));
    const menu = await screen.findByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Edit", "Legacy action", "Extension action"]);
    await user.click(within(menu).getByRole("menuitem", { name: "Edit" }));
    await waitFor(() => expect(action.onSelect).toHaveBeenCalledTimes(1));
    expect(operations).toContain("click");
  });
});

test("row visibility uses static identity plus boolean or per-record predicates", () => {
  const row = { enabled: false };
  const actions = [
    {
      key: "enable" as const,
      hidden: (value: typeof row) => value.enabled,
      onSelect: () => {},
    },
    {
      key: "disable" as const,
      hidden: (value: typeof row) => !value.enabled,
      onSelect: () => {},
    },
  ];
  assert.equal(rowActionCondition(undefined, row), false);
  assert.equal(rowActionCondition(true, row), true);
  assert.deepEqual(
    visibleRowActions(actions, row).map((action) => action.key),
    ["enable"],
  );
  assert.deepEqual(
    visibleRowActions(actions, { enabled: true }).map((action) => action.key),
    ["disable"],
  );
});
test("duplicate and blank action identities fail early", () => {
  const edit = { key: "edit" as const, onSelect: () => {} };
  assert.throws(() => validateRowActions([edit, edit]), /unique/);
  assert.throws(
    () =>
      validateRowActions([{ key: " ", label: "Empty", onSelect: () => {} }]),
    /non-empty/,
  );
  assert.doesNotThrow(() =>
    validateRowActions([
      edit,
      { key: "custom", label: "Custom", onSelect: () => {} },
    ]),
  );
});

it("aligns legacy Button-backed menu actions at logical start without losing execution", async () => {
  const user = userEvent.setup();
  const edit = vi.fn();
  render(
    <DataTable
      {...tableProps}
      rowActionsMode="menu"
      renderRowActions={() => (
        <Button onClick={edit}>Edit legacy record</Button>
      )}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Actions for row a" }));
  const item = await screen.findByRole("menuitem", {
    name: "Edit legacy record",
  });
  expect(item).toHaveAttribute("data-justify", "start");
  await user.click(item);
  expect(edit).toHaveBeenCalledTimes(1);
});

it("reserves additional inline track space for multiple declarative commands", () => {
  render(
    <DataTable
      {...tableProps}
      columnLayout="content"
      rowActions={[
        { key: "view", onSelect: () => {} },
        { key: "edit", onSelect: () => {} },
        { key: "delete", onSelect: () => {} },
      ]}
    />,
  );
  const tracks = screen
    .getByRole("table")
    .style.getPropertyValue("--pm-datatable-columns")
    .trim()
    .split(/\s+/);
  expect(Number.parseFloat(tracks.at(-1)!)).toBeGreaterThan(72);
  const row = screen.getByText("Alpha").closest("tr")!;
  expect(within(row).getByRole("button", { name: "View" })).toBeInTheDocument();
  expect(within(row).getByRole("button", { name: "Edit" })).toBeInTheDocument();
  expect(
    within(row).getByRole("button", { name: "Delete" }),
  ).toBeInTheDocument();
});

it("keeps the first three visible actions inline and moves the rest into one ordered menu", async () => {
  const user = userEvent.setup();
  const execute = vi.fn();
  render(
    <DataTable
      {...tableProps}
      data={[rows[0]]}
      rowActions={[
        { key: "view", onSelect: execute },
        {
          key: "hidden",
          label: "Hidden command",
          hidden: true,
          onSelect: execute,
        },
        { key: "edit", onSelect: execute },
        {
          key: "duplicate",
          label: "Duplicate",
          disabled: true,
          onSelect: execute,
        },
        { key: "archive", label: "Archive", onSelect: execute },
        { key: "delete", onSelect: execute },
      ]}
    />,
  );
  expect(screen.getByRole("button", { name: "View" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Duplicate" })).toBeDisabled();
  expect(screen.queryByText("Hidden command")).toBeNull();
  expect(screen.queryByRole("button", { name: "Archive" })).toBeNull();
  const trigger = screen.getByRole("button", { name: "Actions for row a" });
  trigger.focus();
  await user.keyboard("{ArrowDown}");
  const menu = await screen.findByRole("menu");
  expect(
    within(menu)
      .getAllByRole("menuitem")
      .map((item) => item.textContent),
  ).toEqual(["Archive", "Delete"]);
  await user.keyboard("{Home}{Enter}");
  await waitFor(() => expect(execute).toHaveBeenCalledTimes(1));
  expect(execute.mock.calls[0][0]).toEqual(rows[0]);
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("includes legacy fragments and contributed actions in overflow without losing their ordering", async () => {
  const user = userEvent.setup();
  const runtime: UiExtensionRuntime = {
    registerSurface: () => {},
    renderUi: (request) =>
      request.surface === "table" && request.point === "row.actions" ? (
        <Button>Extension action</Button>
      ) : null,
    resolveUi: async () => [],
    runOperation: async ({ payload, execute }) => ({
      status: "completed",
      execution: "owner",
      result: await execute(payload),
    }),
    emitEvent: async () => {},
    resolveProviders: async () => [],
  };
  render(
    <UiExtensionRuntimeProvider runtime={runtime}>
      <DataTable
        {...tableProps}
        data={[rows[0]]}
        maxInlineActions={1}
        {...{
          __pmExtension: {
            key: "records.table",
            surface: "table",
            contract: { id: "plugmatica.ui.table", version: "1.0.0" },
            scope: null,
          },
        }}
        rowActions={[{ key: "edit", onSelect: () => {} }]}
        renderRowActions={() => (
          <>
            <Button>Legacy first</Button>
            <Button>Legacy second</Button>
          </>
        )}
      />
    </UiExtensionRuntimeProvider>,
  );
  expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Actions for row a" }));
  const menu = await screen.findByRole("menu");
  expect(
    within(menu)
      .getAllByRole("menuitem")
      .map((item) => item.textContent),
  ).toEqual(["Legacy first", "Legacy second", "Extension action"]);
});

it("supports zero inline actions and omits unnecessary overflow triggers", () => {
  const actions = [{ key: "edit" as const, onSelect: () => {} }];
  const { rerender } = render(
    <DataTable {...tableProps} data={[rows[0]]} rowActions={actions} />,
  );
  expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Actions for row a" }),
  ).toBeNull();
  rerender(
    <DataTable
      {...tableProps}
      data={[rows[0]]}
      rowActions={actions}
      maxInlineActions={0}
    />,
  );
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  expect(
    screen.getByRole("button", { name: "Actions for row a" }),
  ).toBeInTheDocument();
});
