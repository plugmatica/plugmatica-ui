import { Button, Form, FormFieldWrapper, Input } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Values = { reference: string };

export default function CustomFormFieldDemo() {
  const form = useForm<Values>({ defaultValues: { reference: "" } });
  const [saved, setSaved] = React.useState("");

  return (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">
        Bind a custom Input through the public FormFieldWrapper. The wrapper
        owns its label, description, error message and React Hook Form state.
        Submit an invalid reference first to see its validation message.
      </p>
      <Form form={form} onSubmit={(values) => setSaved(values.reference)}>
        <Form.Fields>
          <FormFieldWrapper<Values, "reference">
            name="reference"
            label="Invoice reference"
            description="Use the format INV-1234."
            required
            rules={{
              validate: (value) =>
                /^INV-\d{4}$/.test(value) || "Enter a reference such as INV-1234.",
            }}
            render={({ field }) => <Input {...field} placeholder="INV-1234" />}
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Validate reference</Button>
        </Form.Actions>
      </Form>
      <p role="status">{saved ? `Validated ${saved}` : "No validated reference yet."}</p>
    </div>
  );
}
