import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { expect, it, vi } from "vitest";
import { Form } from "./Form";

it("keeps RHF in charge when native and checked controls have consumer callbacks", async () => {
  const change = vi.fn();
  const blur = vi.fn();
  const checked = vi.fn();
  function Harness() {
    const form = useForm({
      defaultValues: { reference: "initial", approved: false },
    });
    const values = useWatch({ control: form.control });
    return (
      <Form form={form} onSubmit={() => undefined}>
        <Form.Input
          name="reference"
          label="Reference"
          onChange={change}
          onBlur={blur}
        />
        <Form.Checkbox
          name="approved"
          label="Approved"
          onCheckedChange={checked}
        />
        <output data-testid="values">{JSON.stringify(values)}</output>
      </Form>
    );
  }
  render(<Harness />);
  const reference = screen.getByRole("textbox", { name: "Reference" });
  fireEvent.change(reference, { target: { value: "updated" } });
  fireEvent.blur(reference);
  fireEvent.click(screen.getByRole("checkbox", { name: "Approved" }));
  await waitFor(() =>
    expect(
      JSON.parse(screen.getByTestId("values").textContent ?? "{}"),
    ).toMatchObject({ reference: "updated", approved: true }),
  );
  expect(change).toHaveBeenCalledTimes(1);
  expect(blur).toHaveBeenCalledTimes(1);
  expect(checked).toHaveBeenCalledWith(true);
});
