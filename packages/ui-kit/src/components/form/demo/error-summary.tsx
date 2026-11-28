import { Button, Form } from "@plugmatica/ui-kit";
import { useState } from "react";
import { useForm } from "react-hook-form";

type Values = { name: string; email: string };

export default function FormErrorSummaryDemo() {
  const [submitted, setSubmitted] = useState<Values | null>(null);
  const form = useForm<Values>({ defaultValues: { name: "", email: "" } });

  return (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">
        Submit the empty form to create multiple validation errors. The summary
        links back to the invalid fields; fix them and submit again to see the
        successful result.
      </p>
      <Form form={form} onSubmit={(values) => setSubmitted(values)}>
        <Form.ErrorSummary<Values> />
        <Form.Fields>
          <Form.Input name="name" label="Name" required />
          <Form.Input
            name="email"
            label="Email"
            type="email"
            required
            description="We use this address for account notifications."
            rules={{
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address.",
              },
            }}
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Validate and save</Button>
        </Form.Actions>
      </Form>
      <p role="status" className="text-sm">
        {submitted
          ? `Saved ${submitted.name} (${submitted.email}).`
          : "Nothing saved yet."}
      </p>
    </div>
  );
}
