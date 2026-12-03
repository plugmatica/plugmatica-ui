import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Values = { accountId: string; notes: string };

export default function FormFieldStatesDemo() {
  const form = useForm<Values>({
    defaultValues: { accountId: "CUS-1042", notes: "Managed by finance" },
  });
  const [submitted, setSubmitted] = React.useState<Values | null>(null);

  return (
    <Stack width={576} shrink gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Read-only values remain readable and focusable. Disabled controls are
        unavailable for editing. Submit to inspect the values provided by the
        form.
      </Typography.Text>
      <Form form={form} onSubmit={(values) => setSubmitted(values)}>
        <Form.Fields>
          <Form.Input
            name="accountId"
            label="Account ID"
            description="Assigned by the platform and cannot be edited."
            readOnly
          />
          <Form.TextArea
            name="notes"
            label="Notes"
            description="This field is unavailable while the account is locked."
            disabled
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Inspect submitted values</Button>
        </Form.Actions>
      </Form>
      <Typography.Text as="div" size="xs" role="status">
        {submitted ? JSON.stringify(submitted, null, 2) : "No submission yet."}
      </Typography.Text>
    </Stack>
  );
}
