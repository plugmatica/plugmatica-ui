import { Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";

type Values = { name: string };

export default function ControlledFormFieldDemo() {
  const form = useForm<Values>({ defaultValues: { name: "Northwind" } });
  const name = useWatch({ control: form.control, name: "name" });

  return (
    <Stack width={576} shrink gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        React Hook Form owns the field value. Edit the input and compare it with
        the live value below; no second local state or submit cycle is involved.
      </Typography.Text>
      <Form form={form} onSubmit={() => undefined}>
        <Form.Fields>
          <Form.Input name="name" label="Customer name" />
        </Form.Fields>
      </Form>
      <Typography.Text as="p" size="sm" role="status">
        Current form value:{" "}
        <Typography.Text as="strong" weight="semibold">
          {name || "—"}
        </Typography.Text>
      </Typography.Text>
    </Stack>
  );
}
