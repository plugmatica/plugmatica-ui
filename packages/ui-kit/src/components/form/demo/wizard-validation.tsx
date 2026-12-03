import { Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
type Values = { name: string; email: string };
export default function WizardValidationDemo() {
  const form = useForm<Values>({ defaultValues: { name: "", email: "" } });
  const attemptsRef = React.useRef(0);
  const [attempts, setAttempts] = React.useState(0);
  const [saved, setSaved] = React.useState<Values | null>(null);
  return (
    <Stack shrink gap="md">
      <Typography.Text as="p">
        Try Next with an empty Name. Enter advances the active step. The first
        valid Finish simulates a failed request; retry preserves the draft and
        succeeds.
      </Typography.Text>
      <Form
        form={form}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 400));
          attemptsRef.current += 1;
          setAttempts(attemptsRef.current);
          if (attemptsRef.current === 1)
            throw new Error(
              "Connection lost. Your draft is safe; choose Finish to retry.",
            );
          setSaved(values);
        }}
      >
        <Form.Wizard<Values>>
          <Form.Step
            stepKey="identity"
            title="Identity"
            validationFields={["name"]}
          >
            <Form.Input name="name" label="Name" required />
          </Form.Step>
          <Form.Step
            stepKey="contact"
            title="Contact"
            validationFields={["email"]}
          >
            <Form.Input
              name="email"
              label="Email"
              required
              rules={{
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              }}
            />
          </Form.Step>
        </Form.Wizard>
      </Form>
      <Typography.Text as="p" role="status">
        {saved
          ? `Created ${saved.name} (${saved.email}).`
          : `Completed requests: ${attempts}`}
      </Typography.Text>
    </Stack>
  );
}
