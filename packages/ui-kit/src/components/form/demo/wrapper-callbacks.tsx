import * as React from "react";
import { Button, Form, Typography } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type Values = { reference: string; environment: string; approved: boolean };

/** Local-only preview: callback observers and RHF state both remain active. */
export default function WrapperCallbacksDemo() {
  const form = useForm<Values>({
    defaultValues: {
      reference: "PR-101",
      environment: "staging",
      approved: false,
    },
  });
  const [events, setEvents] = React.useState<string[]>([]);
  const [submitted, setSubmitted] = React.useState<Values | null>(null);
  const record = (event: string) =>
    setEvents((previous) => [...previous.slice(-3), event]);

  return (
    <Form form={form} onSubmit={(values) => setSubmitted(values)}>
      <Form.Fields>
        <Form.Input<Values>
          name="reference"
          label="Reference"
          required
          onChange={(event) =>
            record(`Reference changed to ${event.target.value}`)
          }
          onBlur={() => record("Reference blurred")}
        />
        <Form.Select<Values>
          name="environment"
          label="Environment"
          options={[
            { label: "Staging", value: "staging" },
            { label: "Production", value: "production" },
          ]}
          onValueChange={(value) => record(`Environment changed to ${value}`)}
        />
        <Form.Checkbox<Values>
          name="approved"
          label="Approved for deployment"
          onCheckedChange={(value) => record(`Approved: ${String(value)}`)}
        />
      </Form.Fields>
      <Form.Actions>
        <Button type="submit">Preview form submission</Button>
      </Form.Actions>
      <Typography.Text as="p" size="sm" color="muted">
        The callbacks below observe changes; Form still validates and owns the
        values.
      </Typography.Text>
      <Typography.Text as="div" aria-live="polite" role="status">
        <Typography.Text as="strong" weight="semibold">
          Recent callbacks:
        </Typography.Text>{" "}
        {events.length ? events.join(" · ") : "Edit a control to see events"}
      </Typography.Text>
      {submitted && (
        <Typography.Text as="div" size="xs" role="status">
          {JSON.stringify(submitted, null, 2)}
        </Typography.Text>
      )}
    </Form>
  );
}
