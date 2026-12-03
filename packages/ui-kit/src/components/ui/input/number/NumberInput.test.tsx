import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./NumberInput";

describe("NumberInput", () => {
  it("preserves native onBlur and commits the numeric draft", () => {
    const onBlur = vi.fn();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Amount"
        defaultValue={2}
        onBlur={onBlur}
        onValueChange={onValueChange}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Amount" });
    fireEvent.change(field, { target: { value: "7.25" } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.blur(field);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(7.25);
  });

  it("runs consumer keyboard handlers without overriding Enter commit", () => {
    const onKeyDown = vi.fn();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Amount"
        defaultValue={1}
        onKeyDown={onKeyDown}
        onValueChange={onValueChange}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Amount" });
    fireEvent.change(field, { target: { value: "8" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(8);
  });

  it("respects consumer prevention of keyboard stepping", () => {
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Amount"
        defaultValue={3}
        onKeyDown={(event) => event.preventDefault()}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Amount" }), {
      key: "ArrowUp",
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps decimals and negatives valid for native forms without a digits-only pattern", () => {
    render(
      <NumberInput
        aria-label="Signed price"
        defaultValue={-1.5}
        precision={2}
      />,
    );
    const field = screen.getByRole("textbox", {
      name: "Signed price",
    }) as HTMLInputElement;
    expect(field.pattern).toBe("");
    expect(field.value).toBe("-1.5");
  });

  it("rejects non-finite results from a custom parser rather than committing NaN", () => {
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Value"
        defaultValue={4}
        parse={() => NaN}
        onValueChange={onValueChange}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Value" });
    fireEvent.change(field, { target: { value: "8" } });
    fireEvent.blur(field);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field).toHaveValue("4");
  });

  it("preserves wheel handlers even when wheel-based steps are turned off", () => {
    const onWheel = vi.fn();
    const ref = React.createRef<HTMLInputElement>();
    render(
      <NumberInput
        ref={ref}
        aria-label="Value"
        defaultValue={4}
        onWheel={onWheel}
      />,
    );
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Value" }));
    fireEvent.wheel(ref.current as HTMLElement, { deltaY: 2 });
    expect(onWheel).toHaveBeenCalledTimes(1);
  });
});
