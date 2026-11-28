import { useState } from "react";
import { Button, Form } from "@plugmatica/ui-kit";
import { useForm, useFormContext } from "react-hook-form";
type CustomerDraft = { name: string; status: string; email: string };
const defaults: CustomerDraft = { name: "", status: "active", email: "" };

function ContextReader() {
  const { watch } = useFormContext<CustomerDraft>();
  return <p>Current name: {watch("name") || "—"}</p>;
}
export default function FormSharedContextDemo() {
  const [submitted, setSubmitted] = useState<unknown>(null);
  const form = useForm<CustomerDraft>({ defaultValues: defaults });
  return (
    <Form form={form} onSubmit={(values) => setSubmitted(values)}>
      <Form.Fields>
        <Form.Input name="name" label="Name" />
        <ContextReader />
      </Form.Fields>
      <Form.Actions>
        <Button type="submit">Save</Button>
      </Form.Actions>
      {submitted ? (
        <pre role="status">{JSON.stringify(submitted, null, 2)}</pre>
      ) : null}
    </Form>
  );
}
