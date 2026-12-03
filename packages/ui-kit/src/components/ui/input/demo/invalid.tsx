import { Button, Form, Input, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function App() {
  const form = useForm<{ email: string }>({
    defaultValues: { email: "alex@" },
  });
  const email = form.watch("email");
  const emailField = form.register("email");
  const [submitted, setSubmitted] = React.useState(false);
  const invalid = submitted && !isEmail(email);
  const valid = submitted && !invalid;
  return (
    <Stack width={384}>
      <Form form={form} noValidate onSubmit={() => setSubmitted(true)}>
        <Stack gap="sm">
          <Typography.Text
            as="label"
            htmlFor="input-email-validation"
            size="sm"
            weight="medium"
          >
            Contact email
          </Typography.Text>
          <Input
            id="input-email-validation"
            type="email"
            name={emailField.name}
            ref={emailField.ref}
            value={email}
            onChange={emailField.onChange}
            onBlur={emailField.onBlur}
            invalid={invalid}
            aria-describedby={
              invalid ? "input-email-error" : "input-email-help"
            }
          />
          {invalid ? (
            <Typography.Text
              as="p"
              id="input-email-error"
              size="sm"
              color="danger"
              role="alert"
            >
              Enter an email address such as alex@example.com.
            </Typography.Text>
          ) : (
            <Typography.Text
              as="p"
              id="input-email-help"
              size="sm"
              color="muted"
            >
              Submit to validate; then edit the value to correct an error.
            </Typography.Text>
          )}
          <Stack direction="row" wrap align="center" gap="md">
            <Button type="submit" size="sm">
              Validate email
            </Button>
            {valid && (
              <Typography.Text size="sm" color="success" role="status">
                Email format is valid.
              </Typography.Text>
            )}
          </Stack>
        </Stack>
      </Form>
    </Stack>
  );
}
