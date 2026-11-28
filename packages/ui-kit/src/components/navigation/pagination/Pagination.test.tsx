import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("uses a 1-based page/onPageChange contract", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <Pagination
        total={50}
        page={2}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Go to page 2" }),
    ).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "Go to page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    await user.click(
      screen.getByRole("button", { name: "Go to previous page" }),
    );
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("renders ellipses for large page counts", () => {
    render(<Pagination total={100} page={1} pageSize={10} />);
    expect(screen.getAllByLabelText("More pages")).toHaveLength(1);
  });

  it("does not render an empty pagination control", () => {
    const { container } = render(<Pagination total={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("normalizes fractional and non-finite page inputs", () => {
    const { rerender } = render(
      <Pagination total={100} page={2.9} pageSize={10.8} />,
    );
    expect(
      screen.getByRole("button", { name: "Go to page 2" }),
    ).toHaveAttribute("aria-current", "page");

    rerender(
      <Pagination total={100} page={Number.NaN} pageSize={Number.NaN} />,
    );
    expect(
      screen.getByRole("button", { name: "Go to page 1" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("clamps an out-of-range controlled page for navigation", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <Pagination
        total={30}
        page={99}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Go to page 3" }),
    ).toHaveAttribute("aria-current", "page");
    await user.click(
      screen.getByRole("button", { name: "Go to previous page" }),
    );
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});

// Mounted React regressions authored here; package Vitest requires installed dependencies.
describe("Pagination: edge cases and accessibility", () => {
  it("does not enumerate huge totals into the DOM", () => {
    render(<Pagination total={Number.MAX_SAFE_INTEGER} page={500000000} pageSize={1} />);
    expect(screen.getAllByRole("button").length).toBeLessThanOrEqual(9);
    expect(screen.getAllByRole("img", { name: "More pages" })).toHaveLength(2);
  });

  it("distinguishes an empty result set from a visible or hidden one-page control", () => {
    const { container, rerender } = render(<Pagination total={0} pageSize={10} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Pagination total={7} pageSize={10} hideOnSinglePage />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Pagination total={7} pageSize={10} />);
    expect(screen.getByRole("button", { name: "Go to page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Go to next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to previous page" })).toBeDisabled();
  });

  it("never calls a controlled page change for the selected page or a disabled boundary", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination total={30} page={3} pageSize={10} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Go to page 3" }));
    await user.click(screen.getByRole("button", { name: "Go to previous page" }));
    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("retains accessible names when a compact container visually hides arrow text", () => {
    render(<Pagination total={240} page={12} pageSize={10} dir="rtl" />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("button", { name: "Go to next page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to previous page" })).toBeInTheDocument();
  });
});
