import {
  Button,
  Form,
  FormFieldWrapper,
  Input,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Values = { reference: string };

export default function CustomFormFieldDemo() {
  const form = useForm<Values>({ defaultValues: { reference: "" } });
  const [saved, setSaved] = React.useState("");

  return (
    <Stack width={576} shrink gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Bind a custom Input through the public FormFieldWrapper. The wrapper
        owns its label, description, error message and React Hook Form state.
        Submit an invalid reference first to see its validation message.
      </Typography.Text>
      <Form form={form} onSubmit={(values) => setSaved(values.reference)}>
        <Form.Fields>
          <FormFieldWrapper<Values, "reference">
            name="reference"
            label="Invoice reference"
            description="Use the format INV-1234."
            required
            rules={{
              validate: (value) =>
                /^INV-\d{4}$/.test(value) ||
                "Enter a reference such as INV-1234.",
            }}
            render={({ field }) => (
              <Input
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={field.disabled}
                placeholder="INV-1234"
              />
            )}
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Validate reference</Button>
        </Form.Actions>
      </Form>
      <Typography.Text as="p" role="status">
        {saved ? `Validated ${saved}` : "No validated reference yet."}
      </Typography.Text>
    </Stack>
  );
}
