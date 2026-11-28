import { Form } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";

type Values = { name: string };

export default function ControlledFormFieldDemo() {
  const form = useForm<Values>({ defaultValues: { name: "Northwind" } });
  const name = useWatch({ control: form.control, name: "name" });

  return (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">
        React Hook Form owns the field value. Edit the input and compare it with
        the live value below; no second local state or submit cycle is involved.
      </p>
      <Form form={form} onSubmit={() => undefined}>
        <Form.Fields>
          <Form.Input name="name" label="Customer name" />
        </Form.Fields>
      </Form>
      <p role="status" className="text-sm">
        Current form value: <strong>{name || "—"}</strong>
      </p>
    </div>
  );
}
