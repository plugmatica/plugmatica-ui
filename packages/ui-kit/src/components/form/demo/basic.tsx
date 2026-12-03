import { Button, Card, Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type ProfileValues = {
  name: string;
  email: string;
};

export default function BasicFormDemo() {
  const form = useForm<ProfileValues>({
    defaultValues: { name: "Ada Lovelace", email: "ada@example.com" },
  });
  const [submitted, setSubmitted] = React.useState<ProfileValues | null>(null);

  return (
    <Stack width={576} shrink gap="md">
      <Form
        form={form}
        extension="profile"
        onSubmit={(values) => setSubmitted(values)}
      >
        <Form.Fields>
          <Form.Input
            name="name"
            label="Name"
            placeholder="Full name"
            required
          />
          <Form.Input
            name="email"
            label="Email"
            type="email"
            placeholder="name@example.com"
            required
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit" color="primary">
            Save profile
          </Button>
          <Button type="reset" variant="outlined">
            Reset
          </Button>
        </Form.Actions>
      </Form>

      {submitted ? (
        <Card variant="subtle" title="Submitted values">
          <Typography.Text as="div" size="xs" role="status">
            {JSON.stringify(submitted, null, 2)}
          </Typography.Text>
        </Card>
      ) : null}
    </Stack>
  );
}
