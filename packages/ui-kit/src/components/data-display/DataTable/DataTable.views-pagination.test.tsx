import * as React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DataTable } from "./DataTable";

const columns = [{ accessorKey: "name", header: "Name" }];
const rows = Array.from({ length: 14 }, (_, index) => ({
  id: String(index),
  name: `Record ${index}`,
}));

describe("DataTable toolbar/view and pagination regression", () => {
  it("returns focus to the search input when clearing its value", async () => {
    const user = userEvent.setup();
    render(<DataTable data={rows} columns={columns} hidePagination />);
    const input = screen.getByRole("textbox", { name: "Filter records..." });
    await user.type(input, "Record 1");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("shows an initial nonstandard five-row page size in the size selector", () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        initialState={{ pagination: { pageSize: 5 } }}
      />,
    );
    const size = screen.getByRole("combobox", { name: "Rows per page" });
    expect(size).toHaveTextContent("5");
  });

  it("does not offer a last-page jump for unknown remote totals", () => {
    render(
      <DataTable
        data={rows.slice(0, 5)}
        columns={columns}
        manualPagination
        pageCount={-1}
      />,
    );
    expect(screen.getByText(/Page 1 of \?/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to last page" }),
    ).toBeDisabled();
  });
});

it("delegates controlled footer navigation and page-size changes to TanStack", async () => {
  const user = userEvent.setup();
  render(
    <DataTable
      data={rows}
      columns={columns}
      initialState={{ pagination: { pageSize: 5 } }}
    />,
  );
  expect(
    screen.getByRole("navigation", { name: "Pagination" }),
  ).toHaveAttribute("data-variant", "compact");
  await user.click(screen.getByRole("button", { name: "Go to last page" }));
  expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
  await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
  await user.click(screen.getByRole("option", { name: "10" }));
  expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Go to first page" }));
  expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
});
