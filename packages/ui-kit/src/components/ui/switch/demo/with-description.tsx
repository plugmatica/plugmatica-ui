import * as React from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Form,
  FormFieldWrapper,
  Stack,
  Switch,
  Typography,
} from "@plugmatica/ui-kit";

type Values = { email: boolean };

export default function App() {
  const form = useForm<Values>({ defaultValues: { email: true } });
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <Form
      form={form}
      onSubmit={({ email }) => {
        setSubmitted(email ? "Weekly digest selected" : "Weekly digest paused");
      }}
    >
      <Stack gap="md" align="start">
        <FormFieldWrapper<Values, "email"> name="email">
          {({ field }) => (
            <Switch
              ref={field.ref}
              label="Email notifications"
              description="Send a weekly digest of activity in your workspace."
              checked={field.value}
              onBlur={field.onBlur}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                setSubmitted(null);
              }}
            />
          )}
        </FormFieldWrapper>
        <Button type="submit" variant="outlined" size="sm">
          Preview saved setting
        </Button>
        <Typography.Text as="p" size="sm" color="muted" role="status">
          {submitted ?? "Choose a setting, then preview the form submission."}
        </Typography.Text>
      </Stack>
    </Form>
  );
}
