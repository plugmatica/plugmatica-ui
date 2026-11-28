import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Rate } from "./Rate";

describe("Rate", () => {
  it("uses radio semantics and follows controlled value updates", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Rate count={5} value={2} onValueChange={onValueChange} />,
    );

    expect(
      screen.getByRole("radiogroup", { name: "Rating" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "2 of 5 stars" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    rerender(<Rate count={5} value={4} onValueChange={onValueChange} />);
    expect(screen.getByRole("radio", { name: "4 of 5 stars" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.click(screen.getByRole("radio", { name: "3 of 5 stars" }));
    expect(onValueChange).toHaveBeenCalledWith(3);
  });

  it("moves selection and focus with radio-group arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rate defaultValue={2} onValueChange={onValueChange} />);

    const second = screen.getByRole("radio", { name: "2 of 5 stars" });
    second.focus();
    await user.keyboard("{ArrowRight}");

    const third = screen.getByRole("radio", { name: "3 of 5 stars" });
    expect(third).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(3);

    await user.keyboard("{Home}");
    expect(screen.getByRole("radio", { name: "1 of 5 stars" })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("allows clearing and prevents disabled activation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Rate defaultValue={3} onValueChange={onValueChange} allowClear />,
    );
    await user.click(screen.getByRole("radio", { name: "3 of 5 stars" }));
    expect(onValueChange).toHaveBeenCalledWith(0);
    onValueChange.mockClear();

    rerender(<Rate value={3} onValueChange={onValueChange} disabled />);
    await user.click(screen.getByRole("radio", { name: "3 of 5 stars" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("rejects invalid count configuration", () => {
    expect(() => render(<Rate count={0} />)).toThrow(RangeError);
  });
});

describe("Rate RTL and dynamic scale", () => {
  it("reverses horizontal arrows in RTL but leaves vertical arrows numeric", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rate dir="rtl" defaultValue={3} onValueChange={onValueChange} />);
    screen.getByRole("radio", { name: "3 of 5 stars" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("radio", { name: "2 of 5 stars" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    await user.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    await user.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });

  it("retains one tabbable star when a dynamic count becomes smaller", () => {
    const { rerender } = render(<Rate count={7} defaultValue={0} />);
    screen.getByRole("radio", { name: "6 of 7 stars" }).focus();
    rerender(<Rate count={3} defaultValue={0} />);
    const stars = screen.getAllByRole("radio");
    expect(stars).toHaveLength(3);
    expect(stars.filter((star) => star.tabIndex === 0)).toHaveLength(1);
  });

  it("composes a consumer onMouseLeave with the hover reset", async () => {
    const user = userEvent.setup();
    const onMouseLeave = vi.fn();
    render(<Rate defaultValue={2} onMouseLeave={onMouseLeave} />);
    const third = screen.getByRole("radio", { name: "3 of 5 stars" });
    await user.hover(third);
    await user.unhover(third);
    expect(onMouseLeave).toHaveBeenCalled();
  });
});
