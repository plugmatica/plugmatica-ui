import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { expect, it } from "vitest";
import { Form } from "./Form";

type Values = {
  contact: { name: string };
  quantity: number;
  accepted: boolean;
  enabled: boolean;
};

function Harness() {
  const form = useForm<Values>({
    defaultValues: {
      contact: { name: "Ada" },
      quantity: 2,
      accepted: false,
      enabled: false,
    },
  });
  const values = useWatch({ control: form.control });
  return (
    <Form form={form} onSubmit={() => undefined}>
      <Form.Input<Values> name="contact.name" label="Contact name" />
      <Form.InputNumber<Values>
        name="quantity"
        label="Quantity"
        stepper={false}
        commitMode="change"
      />
      <Form.Checkbox<Values> name="accepted" label="Accepted" />
      <Form.Switch<Values> name="enabled" label="Enabled" />
      <output data-testid="values">{JSON.stringify(values)}</output>
    </Form>
  );
}

it("retains typed nested paths and native/numeric form bindings", async () => {
  render(<Harness />);
  fireEvent.change(screen.getByRole("textbox", { name: "Contact name" }), {
    target: { value: "Grace" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Quantity" }), {
    target: { value: "7" },
  });
  await waitFor(() =>
    expect(
      JSON.parse(screen.getByTestId("values").textContent ?? "{}"),
    ).toMatchObject({ contact: { name: "Grace" }, quantity: 7 }),
  );
});

it("preserves checked bindings for both checkbox and switch", async () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Accepted" }));
  fireEvent.click(screen.getByRole("switch", { name: "Enabled" }));
  await waitFor(() =>
    expect(
      JSON.parse(screen.getByTestId("values").textContent ?? "{}"),
    ).toMatchObject({ accepted: true, enabled: true }),
  );
});
