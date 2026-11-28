import { Button, Form } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Values = { accountId: string; notes: string };

export default function FormFieldStatesDemo() {
  const form = useForm<Values>({
    defaultValues: { accountId: "CUS-1042", notes: "Managed by finance" },
  });
  const [submitted, setSubmitted] = React.useState<Values | null>(null);

  return (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">
        Read-only values remain readable and focusable. Disabled controls are
        unavailable for editing. Submit to inspect the values provided by the form.
      </p>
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
        <Form.Actions><Button type="submit">Inspect submitted values</Button></Form.Actions>
      </Form>
      <pre role="status" className="text-xs">
        {submitted ? JSON.stringify(submitted, null, 2) : "No submission yet."}
      </pre>
    </div>
  );
}
