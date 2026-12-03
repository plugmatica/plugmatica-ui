import * as React from "react";
import { useForm } from "react-hook-form";
import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";

type Values = { channel: string };
const options = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push notification" },
];

export default function App() {
  const form = useForm<Values>({ defaultValues: { channel: "email" } });
  const [submitted, setSubmitted] = React.useState<string | null>(null);
  return (
    <Form form={form} onSubmit={({ channel }) => setSubmitted(channel)}>
      <Stack gap="md">
        <Form.Radio<Values>
          name="channel"
          label="Preferred channel"
          options={options}
        />
        <Stack direction="row">
          <Button type="submit">Save preference locally</Button>
        </Stack>
        <Typography.Text
          as="p"
          role="status"
          aria-live="polite"
          size="sm"
          color="muted"
        >
          {submitted === null
            ? "Choose a channel, then submit the form."
            : `Submitted channel: ${submitted} (demo only)`}
        </Typography.Text>
      </Stack>
    </Form>
  );
}
