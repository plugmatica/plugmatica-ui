import * as React from "react";
import { useForm } from "react-hook-form";
import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";

const options = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Follow system" },
];

type Values = { theme: string };

export default function App() {
  const form = useForm<Values>({ defaultValues: { theme: "system" } });
  const [submitted, setSubmitted] = React.useState<string | null>(null);
  return (
    <Stack width={384}>
      <Form
        form={form}
        onSubmit={({ theme }) => {
          setSubmitted(
            options.find((option) => option.value === theme)?.label ?? "None",
          );
        }}
      >
        <Stack gap="md">
          <Form.Select<Values>
            name="theme"
            label="Theme preference"
            options={options}
          />
          <Stack direction="row">
            <Button type="submit">Save locally</Button>
          </Stack>
          <Typography.Text
            as="p"
            role="status"
            aria-live="polite"
            size="sm"
            color="muted"
          >
            {submitted
              ? `Form submitted: ${submitted}`
              : "Choose a theme and submit the sample form."}
          </Typography.Text>
        </Stack>
      </Form>
    </Stack>
  );
}
