import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberRange } from "./NumberRange";

describe("NumberRange", () => {
  it("reflects controlled values and emits the complete range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <NumberRange
        value={[1, 10]}
        onValueChange={onValueChange}
        aria-label="Price"
      />,
    );

    expect(screen.getByLabelText("Price minimum")).toHaveValue("1");
    expect(screen.getByLabelText("Price maximum")).toHaveValue("10");

    rerender(
      <NumberRange
        value={[2, 20]}
        onValueChange={onValueChange}
        aria-label="Price"
      />,
    );
    expect(screen.getByLabelText("Price minimum")).toHaveValue("2");
    expect(screen.getByLabelText("Price maximum")).toHaveValue("20");

    await user.clear(screen.getByLabelText("Price minimum"));
    await user.type(screen.getByLabelText("Price minimum"), "3");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith([3, 20]);
  });

  it("disables both inputs", () => {
    render(<NumberRange disabled aria-label="Quantity" />);
    expect(screen.getByLabelText("Quantity minimum")).toBeDisabled();
    expect(screen.getByLabelText("Quantity maximum")).toBeDisabled();
  });
});

describe("NumberRange hard bounds and group semantics", () => {
  it("names both controls and their group without losing the contextual labels", () => {
    render(
      <NumberRange
        aria-label="Revenue"
        defaultValue={[20, 80]}
        min={0}
        max={100}
      />,
    );
    expect(screen.getByRole("group", { name: "Revenue" })).toBeInTheDocument();
    expect(screen.getByLabelText("Revenue minimum")).toHaveValue("20");
    expect(screen.getByLabelText("Revenue maximum")).toHaveValue("80");
  });

  it("limits the editable lower endpoint using both global and selected upper bounds", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberRange
        defaultValue={[20, 80]}
        onValueChange={onValueChange}
        min={10}
        max={70}
        aria-label="Quantity"
      />,
    );
    const minimum = screen.getByLabelText("Quantity minimum");
    await user.clear(minimum);
    await user.type(minimum, "90");
    await user.tab();
    expect(onValueChange).toHaveBeenCalledWith([70, 80]);
  });
});
