import { DemoExtensionHost } from "../../../demo-support/DemoExtensionHost";
import { Button } from "../../../index";

import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
  type UiExtensionSurfaceDescriptor,
} from "../../../extensions";
import { DataTable } from "./DataTable";

import type {
  UiExtensionResolveRequest,
  UiResolvedContribution,
} from "../../../extensions/types";

describe("DataTable Component", () => {
  const columns = [
    { header: "ID", accessorKey: "id" },
    { header: "Name", accessorKey: "name" },
    { header: "Status", accessorKey: "status" },
  ];

  const data = [
    { id: "1", name: "Apple", status: "Active" },
    { id: "2", name: "Banana", status: "Inactive" },
  ];

  // Reuse the measured viewport setup for the fill-layout interaction cases.
  // Each case still owns its exact before/after tracks and edge-case expectation.
  async function withMeasuredFill(
    width: number,
    rowActions: boolean,
    verify: (context: {
      tracks: () => string[];
      resize: (columnId: string, from: number, to: number) => void;
    }) => Promise<void>,
  ) {
    const measurement = vi
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockReturnValue(width);
    try {
      const { container } = render(
        <DataTable
          columns={columns}
          data={data}
          hideToolbar
          hidePagination
          columnLayout="fill"
          rowActionsMode={rowActions ? "menu" : undefined}
          renderRowActions={
            rowActions ? (row) => <button>View {row.name}</button> : undefined
          }
        />,
      );
      const tracks = () =>
        screen
          .getByRole("table")
          .style.getPropertyValue("--pm-datatable-columns")
          .trim()
          .split(/\s+/);
      const resize = (columnId: string, from: number, to: number) => {
        const handle = container.querySelector(
          '.pm-datatable-header-cell[data-column-id="' +
            columnId +
            '"] .pm-datatable-resizer',
        );
        expect(handle, `missing resizer for ${columnId}`).not.toBeNull();
        fireEvent.mouseDown(handle as Element, { clientX: from });
        fireEvent.mouseMove(document, { clientX: to });
        fireEvent.mouseUp(document, { clientX: to });
      };
      await verify({ tracks, resize });
    } finally {
      measurement.mockRestore();
    }
  }

  it("renders empty state when no data is provided", () => {
    render(<DataTable columns={columns} data={[]} />);

    expect(screen.getByText("No records yet")).toBeInTheDocument();
  });

  it("supports global filtering", async () => {
    const { getByPlaceholderText, getByText, queryByText } = render(
      <DataTable columns={columns} data={data} />,
    );

    // New placeholder is "Filter records..."
    const searchInput = getByPlaceholderText("Filter records...");

    await act(async () => {
      fireEvent.change(searchInput, { target: { value: "Apple" } });
    });

    expect(getByText("Apple")).toBeInTheDocument();
    expect(queryByText("Banana")).not.toBeInTheDocument();
  });

  it("uses localized user-facing labels for filter-row placeholders", () => {
    render(<DataTable columns={columns} data={data} enableFilterRow />);

    expect(screen.getByPlaceholderText("Filter ID")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Filter Name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Filter Status")).toBeInTheDocument();
  });

  it("supports pagination", async () => {
    const manyData = Array.from({ length: 15 }, (_, i) => ({
      id: `${i + 1}`,
      name: `Item ${i + 1}`,
      status: "Active",
    }));

    const { getByLabelText, getByText, queryByText } = render(
      <DataTable
        columns={columns}
        data={manyData}
        initialState={{ pagination: { pageSize: 5 } }}
      />,
    );

    expect(getByText("Item 1")).toBeInTheDocument();
    expect(queryByText("Item 6")).not.toBeInTheDocument();

    // The shared Pagination uses accessible names for its arrow controls.
    const nextButton = screen.getByRole("button", { name: "Go to next page" });
    await act(async () => {
      fireEvent.click(nextButton);
    });

    expect(queryByText("Item 1")).not.toBeInTheDocument();
    expect(getByText("Item 6")).toBeInTheDocument();
  });

  it("manualPagination renders the complete server-owned page when the footer is hidden", () => {
    const serverPage = Array.from({ length: 199 }, (_, i) => ({
      id: String(i + 1),
      name: `Run ${i + 1}`,
      status: "Succeeded",
    }));
    const baseline = render(
      <DataTable
        columns={columns}
        data={serverPage}
        hideToolbar
        hidePagination
      />,
    );
    // hidePagination is only a presentation switch: the default row model
    // still slices down to 10 while offering no visible page controls.
    expect(screen.getByText("Run 10")).toBeInTheDocument();
    expect(screen.queryByText("Run 11")).not.toBeInTheDocument();
    baseline.unmount();

    render(
      <DataTable
        columns={columns}
        data={serverPage}
        hideToolbar
        hidePagination
        manualPagination
        manualSorting
        enableSorting={false}
        enableGlobalFilter={false}
        enableColumnFilters={false}
      />,
    );
    expect(screen.getByText("Run 199")).toBeInTheDocument();
    // One header, every visible server row, and no pagination footer.
    expect(screen.getAllByRole("row")).toHaveLength(200);
    expect(
      screen.queryByRole("button", { name: "Go to next page" }),
    ).not.toBeInTheDocument();
  });

  it("supports user-facing column visibility and column management", async () => {
    const { getByText } = render(
      <DataTable columns={columns} data={data} enableColumnReordering />,
    );

    expect(getByText("Status")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(getByText("View options"));

    expect(
      await screen.findByRole("checkbox", { name: "Name" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("checkbox", { name: "name" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reorder column Name" }),
    ).toBeInTheDocument();

    const statusToggle = screen.getByRole("checkbox", { name: "Status" });
    await user.click(statusToggle);

    // Column should be hidden from the table while the management popover
    // remains available and continues to name the hidden column.
    expect(
      within(screen.getByRole("table")).queryByText("Status"),
    ).not.toBeInTheDocument();
  });

  it("keeps rendered column tracks stable when row selection changes", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataTable columns={columns} data={data} showSelection />,
    );

    const tableElement = container.querySelector(
      ".pm-datatable",
    ) as HTMLElement;
    const before = tableElement.style.getPropertyValue(
      "--pm-datatable-columns",
    );
    await user.click(screen.getByRole("checkbox", { name: "Select row 0" }));
    const after = tableElement.style.getPropertyValue("--pm-datatable-columns");

    expect(after).toBe(before);
  });

  it("handles large datasets with virtualization", async () => {
    const hugeData = Array.from({ length: 1000 }, (_, i) => ({
      id: `${i + 1}`,
      name: `Item ${i + 1}`,
      status: "Active",
    }));

    const { container } = render(
      <DataTable columns={columns} data={hugeData} virtualized />,
    );

    const spacer = container.querySelector("tbody tr td");
    // Default page size is 10. Compact enterprise estimate: 10 * 36 = 360px.
    expect(spacer).toHaveStyle("height: 360px");
  });

  it("supports server-side simulation", async () => {
    const onSortingChange = vi.fn();
    const onPaginationChange = vi.fn();

    const { getByLabelText } = render(
      <DataTable
        columns={columns}
        data={data}
        manualSorting
        manualPagination
        onSortingChange={onSortingChange}
        onPaginationChange={onPaginationChange}
        pageCount={10}
      />,
    );

    const nameHeader = screen.getByText("Name");
    await act(async () => {
      fireEvent.click(nameHeader);
    });

    expect(onSortingChange).toHaveBeenCalled();

    const nextButton = screen.getByRole("button", { name: "Go to next page" });
    await act(async () => {
      fireEvent.click(nextButton);
    });
    expect(onPaginationChange).toHaveBeenCalled();
  });

  it("shows selection state above the table rather than inside pagination", async () => {
    const { container, getByRole } = render(
      <DataTable columns={columns} data={data} showSelection />,
    );

    expect(container.querySelector(".pm-datatable-selection-bar")).toBeNull();

    const selectAllCheckbox = getByRole("checkbox", { name: "Select all" });
    await act(async () => {
      fireEvent.click(selectAllCheckbox);
    });

    const selectionBar = container.querySelector(".pm-datatable-selection-bar");
    expect(selectionBar).not.toBeNull();
    expect(selectionBar).toHaveTextContent("2 of 2 row(s) selected.");
    expect(
      selectionBar?.querySelector(".pm-datatable-selection-actions"),
    ).not.toBeEmptyDOMElement();
    expect(
      getByRole("button", { name: "Clear selection" }),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".pm-datatable-pagination"),
    ).not.toHaveTextContent(/row\(s\) selected/i);

    await act(async () => {
      fireEvent.click(getByRole("button", { name: "Clear selection" }));
    });
    expect(container.querySelector(".pm-datatable-selection-bar")).toBeNull();
  });

  it("does not reserve an empty row-actions column for an extension surface with no contributions", () => {
    const { container } = render(
      <DataTable
        extension="test.customers"
        columns={columns}
        data={data}
        showSelection
      />,
    );

    expect(
      container.querySelector('[data-column-id="__pm_extension_row_actions"]'),
    ).not.toBeInTheDocument();
  });

  it("does not render an empty header action region for the selection column", () => {
    render(<DataTable columns={columns} data={data} showSelection />);

    const selectAllCheckbox = screen.getByRole("checkbox", {
      name: "Select all",
    });
    const selectionHeader = selectAllCheckbox.closest("th");
    expect(selectionHeader).not.toBeNull();
    expect(
      selectionHeader?.querySelector(".pm-datatable-header-actions"),
    ).toBeNull();
  });

  it("supports inline editing", async () => {
    const onDataChange = vi.fn();
    const editableColumns = [
      {
        header: "Name",
        accessorKey: "name",
        cell: ({ getValue, row: { index }, column: { id }, table }: any) => {
          const initialValue = getValue();
          const [value, setValue] = React.useState(initialValue);
          const onBlur = () => {
            (table.options.meta as any)?.updateData(index, id, value);
          };
          return (
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={onBlur}
              className="w-full bg-transparent outline-none"
            />
          );
        },
      },
    ];

    const { getByDisplayValue } = render(
      <DataTable
        columns={editableColumns}
        data={data}
        meta={{ updateData: onDataChange } as any}
      />,
    );

    const input = getByDisplayValue("Apple");

    await act(async () => {
      fireEvent.change(input, { target: { value: "Apricot" } });
    });
    await act(async () => {
      fireEvent.blur(input);
    });

    expect(onDataChange).toHaveBeenCalledWith(0, "name", "Apricot");
  });

  it("keeps internal sorting active when a caller controls another state slice", async () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        state={{ columnVisibility: { status: false } }}
      />,
    );

    const nameHeader = screen.getByText("Name").closest("th");
    expect(nameHeader).toHaveAttribute("aria-sort", "none");

    await act(async () => {
      fireEvent.click(screen.getByText("Name"));
    });
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");

    await act(async () => {
      fireEvent.click(screen.getByText("Name"));
    });
    expect(nameHeader).toHaveAttribute("aria-sort", "descending");
  });

  it("supports keyboard sorting when column reordering is disabled", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={data} />);
    const sortButton = screen.getByRole("button", { name: "Name" });
    const nameHeader = sortButton.closest("th");

    sortButton.focus();
    await user.keyboard("{Enter}");
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
  });

  it("keeps sorting keyboard-accessible when column reordering is enabled", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={data} enableColumnReordering />);

    const sortButton = screen.getByRole("button", { name: "Name" });
    const reorderButton = screen.getByRole("button", {
      name: "Reorder column name",
    });
    const nameHeader = sortButton.closest("th");

    expect(reorderButton).toBeEnabled();
    sortButton.focus();
    await user.keyboard("{Enter}");
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
  });
  it("uses the standard table surface for styled DataTable columns", async () => {
    const descriptors: UiExtensionSurfaceDescriptor[] = [];
    let columnResolveCalls = 0;
    const runtime: UiExtensionRuntime = {
      registerSurface: (descriptor) => {
        descriptors.push(descriptor);
      },
      renderUi: () => null,
      async resolveUi<TContribution = unknown, TPayload = unknown>(
        request: UiExtensionResolveRequest<TPayload>,
      ): Promise<UiResolvedContribution<TContribution>[]> {
        if (request.surface === "table" && request.point === "columns") {
          columnResolveCalls += 1;
        }
        const contributions =
          request.surface === "table" && request.point === "columns"
            ? [
                {
                  id: "test-column-extension",
                  extensionKey: "test-column-extension",
                  sourcePluginIdentifier: "test.plugin",
                  order: 1000,
                  contribution: {
                    key: "extension-column",
                    header: "Extension",
                    renderCell: (row: { name: string }) => row.name,
                  },
                },
              ]
            : [];

        return contributions as unknown as UiResolvedContribution<TContribution>[];
      },
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    const { rerender } = render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <DataTable
          {...{
            __pmExtension: {
              key: "records.table",
              surface: "table",
              contract: { id: "plugmatica.ui.table", version: "1.0.0" },
              scope: null,
            },
          }}
          columns={columns}
          data={data}
        />
      </UiExtensionRuntimeProvider>,
    );

    expect(descriptors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          surface: "table",
          surfaceKey: "records.table",
          component: "DataTable",
          operations: [
            "refresh",
            "export",
            "row.select",
            "sort.change",
            "filter.change",
            "pagination.change",
          ],
        }),
      ]),
    );

    expect(await screen.findByText("Extension")).toBeInTheDocument();
    expect(screen.getAllByText("Apple").length).toBeGreaterThan(0);
    expect(columnResolveCalls).toBe(1);

    rerender(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <DataTable
          {...{
            __pmExtension: {
              key: "records.table",
              surface: "table",
              contract: { id: "plugmatica.ui.table", version: "1.0.0" },
              scope: null,
            },
          }}
          columns={columns}
          data={data.map((row) => ({ ...row }))}
        />
      </UiExtensionRuntimeProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(columnResolveCalls).toBe(1);
  });

  it("distinguishes filtered-empty state from an empty dataset", async () => {
    render(<DataTable columns={columns} data={data} />);
    fireEvent.change(screen.getByPlaceholderText("Filter records..."), {
      target: { value: "does-not-exist" },
    });

    expect(await screen.findByText("No matching results")).toBeInTheDocument();
  });

  it("renders owner loading and error state slots", () => {
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={[]}
        loading
        loadingState={<div>Loading customers</div>}
      />,
    );
    expect(screen.getByText("Loading customers")).toBeInTheDocument();

    rerender(
      <DataTable
        columns={columns}
        data={data}
        error={new Error("Customer query failed")}
        errorState={(error) => <div>{error.message}</div>}
      />,
    );
    expect(screen.getByText("Customer query failed")).toBeInTheDocument();
  });

  it("preserves controlled row identity across refreshed row objects", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={data}
        showSelection
        getRowId={(row) => row.id}
      />,
    );

    const firstRow = screen.getByRole("checkbox", { name: "Select row 1" });
    await user.click(firstRow);
    await waitFor(() =>
      expect(
        screen.getByRole("checkbox", { name: "Select row 1" }),
      ).toBeChecked(),
    );

    rerender(
      <DataTable
        columns={columns}
        data={data.map((row) => ({ ...row }))}
        showSelection
        getRowId={(row) => row.id}
      />,
    );
    expect(
      screen.getByRole("checkbox", { name: "Select row 1" }),
    ).toBeChecked();
  });
  it("fills the available width while preserving an explicit content layout", () => {
    const { rerender } = render(
      <DataTable columns={columns} data={data} hideToolbar hidePagination />,
    );

    const table = screen.getByRole("table");
    // JSDOM does not preserve CSS max() in the inline style declaration.
    // The fill contract is therefore protected by the concrete minimum width
    // and tracks here; browser coverage verifies the 100% fill behaviour.
    expect(table).toHaveStyle({ minWidth: "450px" });
    expect(table.style.getPropertyValue("--pm-datatable-columns")).toBe(
      "150px 150px 150px",
    );

    rerender(
      <DataTable
        columns={columns}
        data={data}
        columnLayout="content"
        hideToolbar
        hidePagination
      />,
    );
    expect(table.style.getPropertyValue("--pm-datatable-columns")).toBe(
      "150px 150px 150px",
    );
    expect(table).toHaveStyle({ width: "450px" });
  });

  it("keeps readable column minimums and lets wide tables overflow horizontally", () => {
    const wideColumns = Array.from({ length: 8 }, (_, index) => ({
      header: `Column ${index + 1}`,
      accessorKey: `column${index + 1}`,
    }));
    const wideData = [
      Object.fromEntries(
        wideColumns.map((_, index) => [
          `column${index + 1}`,
          `Value ${index + 1}`,
        ]),
      ),
    ];

    const { container } = render(
      <DataTable
        columns={wideColumns}
        data={wideData}
        hideToolbar
        hidePagination
      />,
    );

    const table = screen.getByRole("table");
    expect(table).toHaveStyle({
      width: "max(100%, 1200px)",
      minWidth: "1200px",
      maxWidth: "none",
    });
    expect(table.style.getPropertyValue("--pm-datatable-columns")).toContain(
      "150px",
    );
    expect(container.querySelector(".pm-datatable-viewport")).not.toBeNull();
  });

  it("keeps density as an explicit component state across rerenders", () => {
    const { container, rerender } = render(
      <DataTable
        columns={columns}
        data={data}
        density="compact"
        hideToolbar
        hidePagination
      />,
    );

    const root = container.querySelector(".pm-datatable-container");
    expect(root).toHaveAttribute("data-density", "compact");

    rerender(
      <DataTable
        columns={columns}
        data={data}
        density="relaxed"
        hideToolbar
        hidePagination
      />,
    );
    expect(root).toHaveAttribute("data-density", "relaxed");
  });

  it("resizes one column without changing sibling column tracks", () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        hidePagination
        columnLayout="content"
      />,
    );

    const table = screen.getByRole("table");
    const tracksBefore = table.style
      .getPropertyValue("--pm-datatable-columns")
      .trim()
      .split(/\s+/);
    const firstResizer = container.querySelector(
      '.pm-datatable-header-cell[data-column-id="id"] .pm-datatable-resizer',
    );
    expect(firstResizer).not.toBeNull();

    fireEvent.mouseDown(firstResizer as Element, { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 140 });
    fireEvent.mouseUp(document, { clientX: 140 });

    const tracksAfter = table.style
      .getPropertyValue("--pm-datatable-columns")
      .trim()
      .split(/\s+/);
    expect(tracksAfter[0]).not.toBe(tracksBefore[0]);
    expect(tracksAfter.slice(1)).toEqual(tracksBefore.slice(1));
  });

  it("keeps fill width after manual resizing by compensating with the nearest sibling", async () => {
    await withMeasuredFill(600, false, async ({ tracks, resize }) => {
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "200px", "200px"]),
      );
      resize("id", 200, 40);
      await waitFor(() => expect(tracks()).toEqual(["40px", "360px", "200px"]));
    });
  });

  it("keeps the actions utility column at the viewport edge after a data-column resize", async () => {
    await withMeasuredFill(800, true, async ({ tracks, resize }) => {
      const assertEdge = () => {
        expect(tracks().at(-1)).toBe("72px");
        expect(
          tracks().reduce((sum, track) => sum + Number.parseFloat(track), 0),
        ).toBeCloseTo(800, 3);
      };
      await waitFor(assertEdge);
      resize("id", 200, 80);
      await waitFor(assertEdge);
    });
  });

  it("resizes the penultimate data column against the previous column when actions are fixed", async () => {
    await withMeasuredFill(672, true, async ({ tracks, resize }) => {
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "200px", "200px", "72px"]),
      );
      resize("status", 200, 240);
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "160px", "240px", "72px"]),
      );
    });
  });

  it("allows the final ordinary column to resize while the previous column absorbs fill", async () => {
    await withMeasuredFill(600, false, async ({ tracks, resize }) => {
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "200px", "200px"]),
      );
      resize("status", 200, 240);
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "160px", "240px"]),
      );
    });
  });

  it("preserves existing horizontal overflow when a different column is resized next", async () => {
    await withMeasuredFill(600, false, async ({ tracks, resize }) => {
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "200px", "200px"]),
      );
      resize("id", 200, 700);
      await waitFor(() => expect(tracks()).toEqual(["700px", "20px", "20px"]));
      resize("name", 20, 60);
      await waitFor(() => expect(tracks()).toEqual(["700px", "60px", "20px"]));
    });
  });

  it("allows the row-actions utility column to be resized without becoming a fill absorber", async () => {
    await withMeasuredFill(672, true, async ({ tracks, resize }) => {
      await waitFor(() =>
        expect(tracks()).toEqual(["200px", "200px", "200px", "72px"]),
      );
      resize("__pm_extension_row_actions", 72, 120);
      await waitFor(() => {
        expect(tracks().at(-1)).toBe("120px");
        expect(
          tracks().reduce((sum, track) => sum + Number.parseFloat(track), 0),
        ).toBeCloseTo(672, 3);
      });
    });
  });

  it("allows a resizable column to shrink below its content width", () => {
    const narrowableColumns = [
      {
        header: "A deliberately long customer column heading",
        accessorKey: "name",
        size: 180,
      },
      { header: "Status", accessorKey: "status", size: 120 },
    ];

    const { container } = render(
      <DataTable
        columns={narrowableColumns}
        data={data}
        hideToolbar
        hidePagination
        columnLayout="content"
      />,
    );

    const firstResizer = container.querySelector(
      '.pm-datatable-header-cell[data-column-id="name"] .pm-datatable-resizer',
    );
    expect(firstResizer).not.toBeNull();

    fireEvent.mouseDown(firstResizer as Element, { clientX: 180 });
    fireEvent.mouseMove(document, { clientX: 40 });
    fireEvent.mouseUp(document, { clientX: 40 });

    const tracks = screen
      .getByRole("table")
      .style.getPropertyValue("--pm-datatable-columns")
      .trim()
      .split(/\s+/);

    expect(tracks[0]).toBe("40px");
  });

  it("still respects an explicit consumer minSize while resizing", () => {
    const constrainedColumns = [
      { header: "Name", accessorKey: "name", size: 180, minSize: 64 },
      { header: "Status", accessorKey: "status", size: 120 },
    ];

    const { container } = render(
      <DataTable
        columns={constrainedColumns}
        data={data}
        hideToolbar
        hidePagination
        columnLayout="content"
      />,
    );

    const firstResizer = container.querySelector(
      '.pm-datatable-header-cell[data-column-id="name"] .pm-datatable-resizer',
    );
    expect(firstResizer).not.toBeNull();

    fireEvent.mouseDown(firstResizer as Element, { clientX: 180 });
    fireEvent.mouseMove(document, { clientX: 0 });
    fireEvent.mouseUp(document, { clientX: 0 });

    const tracks = screen
      .getByRole("table")
      .style.getPropertyValue("--pm-datatable-columns")
      .trim()
      .split(/\s+/);

    expect(tracks[0]).toBe("64px");
  });

  it("uses both grid lines by default and supports every line mode", () => {
    const { container, rerender } = render(
      <DataTable columns={columns} data={data} hideToolbar hidePagination />,
    );

    const root = container.querySelector(".pm-datatable-container");
    expect(root).toHaveAttribute("data-horizontal-lines", "true");
    expect(root).toHaveAttribute("data-vertical-lines", "true");

    rerender(
      <DataTable
        columns={columns}
        data={data}
        gridLines="horizontal"
        hideToolbar
        hidePagination
      />,
    );
    expect(root).toHaveAttribute("data-horizontal-lines", "true");
    expect(root).toHaveAttribute("data-vertical-lines", "false");

    rerender(
      <DataTable
        columns={columns}
        data={data}
        gridLines="none"
        hideToolbar
        hidePagination
      />,
    );
    expect(root).toHaveAttribute("data-horizontal-lines", "false");
    expect(root).toHaveAttribute("data-vertical-lines", "false");
  });

  it("supports a domain-specific global search placeholder", () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        searchPlaceholder="Search customers…"
      />,
    );

    expect(
      screen.getByPlaceholderText("Search customers…"),
    ).toBeInTheDocument();
  });

  it("keeps owner commands in the action region instead of the filter region", () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={data}
        renderCustomToolbar={() => <button>Create customer</button>}
      />,
    );

    const action = screen.getByRole("button", { name: "Create customer" });
    expect(action.closest(".pm-datatable-toolbar-actions")).not.toBeNull();
    expect(action.closest(".pm-datatable-quick-filters")).toBeNull();
    expect(action.closest(".pm-datatable-toolbar-row")).not.toBeNull();
    expect(container.querySelectorAll(".pm-datatable-toolbar")).toHaveLength(1);
  });

  it("caps quick facets at three while keeping every facet in the Filters sheet", async () => {
    const user = userEvent.setup();
    const filterColumns = [
      { header: "ID", accessorKey: "id" },
      { header: "Name", accessorKey: "name" },
      { header: "Status", accessorKey: "status" },
      { header: "Region", accessorKey: "region" },
    ];
    const filterData = [
      { id: "1", name: "Apple", status: "Active", region: "North" },
    ];
    const facetedFilters = [
      {
        columnId: "id",
        title: "ID",
        quick: true,
        options: [{ label: "1", value: "1" }],
      },
      {
        columnId: "name",
        title: "Name",
        quick: true,
        options: [{ label: "Apple", value: "Apple" }],
      },
      {
        columnId: "status",
        title: "Status",
        quick: true,
        options: [{ label: "Active", value: "Active" }],
      },
      {
        columnId: "region",
        title: "Region",
        quick: true,
        options: [{ label: "North", value: "North" }],
      },
    ];

    const { container } = render(
      <DataTable
        columns={filterColumns}
        data={filterData}
        facetedFilters={facetedFilters}
      />,
    );

    expect(
      container.querySelectorAll(
        ".pm-datatable-quick-filters .pm-datatable-faceted-filter-trigger",
      ),
    ).toHaveLength(3);
    const filtersButton = screen.getByRole("button", { name: "Filters" });
    expect(
      filtersButton.closest(".pm-datatable-filter-control"),
    ).not.toBeNull();
    expect(
      filtersButton.closest(".pm-datatable-filter-cluster"),
    ).not.toBeNull();
    expect(filtersButton.closest(".pm-datatable-quick-filters")).toBeNull();
    expect(
      container.querySelector(".pm-datatable-toolbar-actions-viewport"),
    ).toBeNull();

    await user.click(filtersButton);
    expect(
      document.querySelectorAll(
        ".pm-datatable-filter-panel-content .pm-datatable-faceted-filter-panel-trigger",
      ),
    ).toHaveLength(4);
  });

  it("supports single-selection faceted filters", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[
          { header: "Name", accessorKey: "name" },
          { header: "Status", accessorKey: "status" },
        ]}
        data={[
          { name: "Apple", status: "Active" },
          { name: "Banana", status: "Inactive" },
        ]}
        facetedFilters={[
          {
            columnId: "status",
            title: "Status",
            quick: true,
            selectionMode: "single",
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Status:/ }));
    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(
      screen.getByRole("button", { name: /Status: Active/ }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Inactive" }));
    expect(
      screen.getByRole("button", { name: /Status: Inactive/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Active", { selector: "td" }),
    ).not.toBeInTheDocument();
  });

  it("supports multi-selection facets including deselection", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[
          { header: "Name", accessorKey: "name" },
          { header: "Status", accessorKey: "status" },
        ]}
        data={[
          { name: "Apple", status: "Active" },
          { name: "Banana", status: "Inactive" },
          { name: "Cherry", status: "Active" },
        ]}
        facetedFilters={[
          {
            columnId: "status",
            title: "Status",
            quick: true,
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Status:/ }));
    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Cherry")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Inactive" }));
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.getByText("Cherry")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.queryByText("Cherry")).not.toBeInTheDocument();
  });

  it("never exposes advanced filtering for the generated row-actions utility column", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataTable
        columns={columns}
        data={data}
        enableAdvancedFiltering
        rowActionsMode="menu"
        renderRowActions={(row) => <button>View {row.name}</button>}
      />,
    );

    expect(
      container.querySelector(
        '.pm-datatable-header-cell[data-column-id="__pm_extension_row_actions"] .pm-datatable-filter-menu-trigger',
      ),
    ).toBeNull();

    await user.click(screen.getByRole("button", { name: /Filters/ }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(
      dialog.querySelector(
        '[aria-label="Filter __pm_extension_row_actions"], [aria-label="Filter Actions"]',
      ),
    ).toBeNull();
  });

  it("can keep a field-specific advanced filter in the Filters sheet without duplicating it in the header", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[
          {
            header: "Name",
            accessorKey: "name",
            meta: { advancedFilterPlacement: "panel" },
          },
          { header: "Status", accessorKey: "status" },
        ]}
        data={data}
        enableAdvancedFiltering
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Filter Name" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Filter Status" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Filters/ }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(
      within(dialog).getByRole("button", { name: "Filter Name" }),
    ).toBeInTheDocument();
  });

  it("applies standard advanced operators without owner filter functions", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[
          { header: "Name", accessorKey: "name" },
          { header: "Status", accessorKey: "status" },
        ]}
        data={data}
        enableAdvancedFiltering
      />,
    );

    await user.click(screen.getByRole("button", { name: "Filter Name" }));
    const valueInput = screen.getByPlaceholderText("Filter value...");
    await user.type(valueInput, "ppl");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Filter Name" }));
    const filterMenu = document.querySelector(
      ".pm-datatable-filter-menu-content",
    );
    expect(filterMenu).not.toBeNull();
    await user.click(within(filterMenu as HTMLElement).getByRole("combobox"));
    await user.click(
      await screen.findByRole("option", { name: "starts with" }),
    );
    const updatedValueInput = screen.getByPlaceholderText("Filter value...");
    await user.clear(updatedValueInput);
    await user.type(updatedValueInput, "Ban");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
  });

  it("does not expose operator filtering for a column owned by a facet", () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        enableAdvancedFiltering
        facetedFilters={[
          {
            columnId: "status",
            title: "Status",
            quick: true,
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ],
          },
        ]}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Filter Status" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Filter Name" }),
    ).toBeInTheDocument();
  });

  it("surfaces active column filters once in the Filters sheet", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={data}
        enableAdvancedFiltering
        state={{
          columnFilters: [{ id: "status", value: "Active" }],
        }}
      />,
    );

    const statusHeader = screen.getByText("Status").closest("th");
    expect(statusHeader).toHaveAttribute("data-filtered", "true");
    const statusFilterButton = screen.getByRole("button", {
      name: "Filter Status",
    });
    expect(statusFilterButton).toHaveAttribute("data-filtered", "true");
    expect(
      screen.getByRole("button", { name: "Filter Name" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Filters/ }));
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Clear all" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Filter Status" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole("button", { name: "Filter Status" })
        .querySelector(".pm-datatable-filter-menu-panel-summary"),
    ).toHaveTextContent("Active");
    expect(document.querySelector(".pm-datatable-active-filters")).toBeNull();
  });

  it("clears global search from the input without adding another toolbar control", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={data} />);

    const search = screen.getByPlaceholderText("Filter records...");
    await user.type(search, "Apple");
    expect(screen.queryByText("Banana")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Banana")).toBeInTheDocument();
  });

  it("retains current rows while a remote refresh is loading", () => {
    const { container, rerender } = render(
      <DataTable columns={columns} data={data} />,
    );

    rerender(<DataTable columns={columns} data={data} loading />);

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Filter records..."),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".pm-datatable-main-container"),
    ).toHaveAttribute("aria-busy", "true");
    expect(
      container.querySelector(".pm-datatable-body .pm-skeleton"),
    ).toBeNull();
  });

  it("composes owner row actions into a compact standard action menu", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        hidePagination
        rowActionsMode="menu"
        renderRowActions={(row) => <button>View {row.name}</button>}
      />,
    );

    expect(screen.getByText("Actions")).toBeInTheDocument();
    const actionMenus = screen.getAllByRole("button", {
      name: /Actions for row/,
    });
    expect(actionMenus).toHaveLength(2);
    await user.click(actionMenus[0]);
    expect(
      await screen.findByRole("menuitem", { name: "View Apple" }),
    ).toBeInTheDocument();
  });

  it("re-measures fill columns after returning from grid view", async () => {
    const user = userEvent.setup();
    let viewportWidth = 900;
    const clientWidth = vi
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockImplementation(() => viewportWidth);

    try {
      render(
        <DataTable
          columns={columns}
          data={data}
          hidePagination
          columnLayout="fill"
          renderGridView={({ rows }) => (
            <div data-testid="customer-grid">{rows.length} cards</div>
          )}
        />,
      );

      await waitFor(() => {
        expect(
          screen
            .getByRole("table")
            .style.getPropertyValue("--pm-datatable-columns")
            .trim()
            .split(/\s+/),
        ).toEqual(["300px", "300px", "300px"]);
      });

      await user.click(screen.getByRole("button", { name: "Grid view" }));
      expect(screen.getByTestId("customer-grid")).toBeInTheDocument();

      // Simulate the available collection width changing while table mode is
      // unmounted. Returning to table must measure the newly mounted viewport
      // rather than reuse the detached one observed before grid mode.
      viewportWidth = 600;
      await user.click(screen.getByRole("button", { name: "List view" }));

      await waitFor(() => {
        expect(
          screen
            .getByRole("table")
            .style.getPropertyValue("--pm-datatable-columns")
            .trim()
            .split(/\s+/),
        ).toEqual(["200px", "200px", "200px"]);
      });
    } finally {
      clientWidth.mockRestore();
    }
  });

  it("keeps search and faceted filters owned by DataTable across table and grid views", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={data}
        searchPlaceholder="Search customers..."
        facetedFilters={[
          {
            columnId: "status",
            title: "Status",
            quick: true,
            selectionMode: "single",
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ],
          },
        ]}
        renderGridView={({ rows }) => (
          <div data-testid="customer-grid">
            {rows.map((row) => (
              <span key={row.id}>{row.name}</span>
            ))}
          </div>
        )}
      />,
    );

    expect(
      screen.getByPlaceholderText("Search customers..."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Status: All/ }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Grid view" }));
    expect(screen.getByTestId("customer-grid")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search customers..."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Status: All/ }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText("Search customers..."),
      "Apple",
    );
    expect(
      within(screen.getByTestId("customer-grid")).getByText("Apple"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId("customer-grid")).queryByText("Banana"),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "List view" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.queryByTestId("customer-grid")).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search customers...")).toHaveValue(
      "Apple",
    );
  });

  it("keeps manual pagination coherent when loaded rows exceed a stale zero total", () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        manualPagination
        rowCount={0}
      />,
    );

    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to next page" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Go to last page" }),
    ).toBeDisabled();
    expect(
      screen.queryByText(/0 of 0 row\(s\) selected/i),
    ).not.toBeInTheDocument();
  });

  it("keeps a loaded later manual page when its reported row total is stale", async () => {
    const user = userEvent.setup();
    const onPaginationChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        manualPagination
        rowCount={0}
        state={{ pagination: { pageIndex: 2, pageSize: 10 } }}
        onPaginationChange={onPaginationChange}
      />,
    );

    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to next page" }),
    ).toBeDisabled();
    await user.click(
      screen.getByRole("button", { name: "Go to previous page" }),
    );
    await waitFor(() =>
      expect(onPaginationChange).toHaveBeenCalledWith({
        pageIndex: 1,
        pageSize: 10,
      }),
    );
  });

  it("preserves explicit remote page counts even when the row total is stale", () => {
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        manualPagination
        rowCount={0}
        pageCount={5}
      />,
    );
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to last page" }),
    ).toBeEnabled();
    rerender(
      <DataTable
        columns={columns}
        data={data}
        hideToolbar
        manualPagination
        rowCount={0}
        pageCount={-1}
      />,
    );
    expect(screen.getByText("Page 1 of ?")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to next page" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Go to last page" }),
    ).toBeDisabled();
  });

  it("does not infer extra records from an empty remote page", () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        hideToolbar
        manualPagination
        rowCount={0}
        state={{ pagination: { pageIndex: 2, pageSize: 10 } }}
      />,
    );
    expect(screen.getByText("Page 0 of 0")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to previous page" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Go to next page" }),
    ).toBeDisabled();
  });
});
describe("component interaction regressions", () => {
  it("preserves column order across new row and column objects", async () => {
    function Harness({ name }: { name: string }) {
      return (
        <DataTable
          data={[{ id: "1", name }]}
          columns={[
            { accessorKey: "id", header: "ID" },
            { accessorKey: "name", header: "Name" },
          ]}
          renderCustomToolbar={(table) => (
            <Button onClick={() => table.setColumnOrder(["name", "id"])}>
              Name first
            </Button>
          )}
        />
      );
    }
    const { rerender, container } = render(<Harness name="Before" />);
    await userEvent.click(screen.getByRole("button", { name: "Name first" }));
    rerender(<Harness name="After" />);
    expect(container.querySelector("th")).toHaveAttribute(
      "data-column-id",
      "name",
    );
    expect(screen.getByText("After")).toBeInTheDocument();
  });

  it("commits selection after a rerendering owner callback completes", async () => {
    const user = userEvent.setup();
    const calls: Array<[string, boolean]> = [];
    const completions: Array<() => void> = [];

    function Harness() {
      const [selected, setSelected] = React.useState("");
      return (
        <>
          <DataTable
            data={[
              { id: "2", name: "Beta" },
              { id: "1", name: "Alpha" },
            ]}
            columns={[{ accessorKey: "name", header: "Name" }]}
            getRowId={(row) => row.id}
            showSelection
            hidePagination
            onRowSelect={(row, value) => {
              calls.push([row.id, value]);
              setSelected(value ? row.name : "");
              return new Promise<void>((resolve) => {
                completions.push(resolve);
              });
            }}
          />
          <output data-testid="owner-selection">{selected}</output>
        </>
      );
    }

    render(<Harness />);
    const checkbox = () =>
      screen.getByRole("checkbox", { name: "Select row 1" });
    expect(checkbox()).not.toBeChecked();

    for (const selected of [true, false]) {
      await user.click(checkbox());
      await waitFor(() => {
        expect(screen.getByTestId("owner-selection")).toHaveTextContent(
          selected ? /^Alpha$/ : /^$/,
        );
        expect(checkbox()).toBeDisabled();
        // Notification is not the commit: the previous value remains pending.
        expect(checkbox()).toHaveAttribute("aria-checked", String(!selected));
      });

      const finish = completions.shift();
      if (!finish)
        throw new Error("The selection owner callback was not reached");
      await act(async () => {
        finish();
      });
      await waitFor(() => {
        const current = checkbox();
        expect(current.isConnected).toBe(true);
        expect(current).toBeEnabled();
        expect(current).toHaveAttribute("aria-checked", String(selected));
        expect(current.closest("tr")?.getAttribute("data-state")).toBe(
          selected ? "selected" : null,
        );
      });
      expect(
        screen.getByRole("checkbox", { name: "Select row 2" }),
      ).not.toBeChecked();
    }
    expect(calls).toEqual([
      ["1", true],
      ["1", false],
    ]);
  });

  it("applies per-row cancellation to select-all and respects disabled rows", async () => {
    const owner = vi.fn();
    const runtime: Partial<UiExtensionRuntime> = {
      runOperation: async ({ operation, payload, execute }) =>
        operation === "row.select"
          ? { status: "cancelled", execution: "none", result: undefined }
          : {
              status: "completed",
              execution: "owner",
              result: await execute(payload),
            },
    };
    render(
      <DemoExtensionHost surface="table" runtime={runtime}>
        <DataTable
          data={[{ id: "one" }, { id: "two" }]}
          columns={[{ accessorKey: "id", header: "ID" }]}
          getRowId={(row) => row.id}
          showSelection
          onRowSelect={owner}
          enableRowSelection={(row) => row.id !== "two"}
        />
      </DemoExtensionHost>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    await waitFor(() =>
      expect(
        screen.getByRole("checkbox", { name: "Select all" }),
      ).toBeEnabled(),
    );
    expect(owner).not.toHaveBeenCalled();
    expect(
      screen.getByRole("checkbox", { name: "Select row one" }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "Select row two" }),
    ).toBeDisabled();
  });
});
