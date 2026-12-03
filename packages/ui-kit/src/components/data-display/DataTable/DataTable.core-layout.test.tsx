import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { DataTable } from "./DataTable";

const data = [
  { id: "row-a", name: "Alpha" },
  { id: "row-b", name: "Beta" },
];
const columns = [{ accessorKey: "name", header: "Name" }];

describe("DataTable core layout", () => {
  it("uses logical sticky inline edges for selection and row actions", () => {
    const { container } = render(
      <div dir="rtl">
        <DataTable
          data={data}
          columns={columns}
          getRowId={(row) => row.id}
          showSelection
          hideToolbar
          hidePagination
          renderRowActions={(row) => (
            <button type="button">View {row.name}</button>
          )}
        />
      </div>,
    );
    const start = container.querySelector<HTMLTableCellElement>(
      'th[data-sticky-side="left"]',
    );
    const end = container.querySelector<HTMLTableCellElement>(
      'th[data-sticky-side="right"]',
    );
    expect(start).not.toBeNull();
    expect(end).not.toBeNull();
    expect(start?.style.insetInlineStart).toBe("0px");
    expect(end?.style.insetInlineEnd).toBe("0px");
  });

  it("keeps row virtualization compatible with runtime density switches", () => {
    const manyRows = Array.from({ length: 100 }, (_, index) => ({
      id: String(index),
      name: `Row ${index}`,
    }));
    const { container, rerender } = render(
      <DataTable
        data={manyRows}
        columns={columns}
        getRowId={(row) => row.id}
        virtualized
        density="default"
        hideToolbar
        hidePagination
      />,
    );
    expect(container.querySelector(".pm-datatable-container")).toHaveAttribute(
      "data-density",
      "default",
    );
    rerender(
      <DataTable
        data={manyRows}
        columns={columns}
        getRowId={(row) => row.id}
        virtualized
        density="compact"
        hideToolbar
        hidePagination
      />,
    );
    expect(container.querySelector(".pm-datatable-container")).toHaveAttribute(
      "data-density",
      "compact",
    );
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
