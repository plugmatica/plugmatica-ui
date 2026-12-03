import { useState } from "react";
import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type SettingsValues = { project: string; owner: string };

export default function FormLayoutDemo() {
  const [submitted, setSubmitted] = useState<SettingsValues | null>(null);
  const form = useForm<SettingsValues>({
    defaultValues: { project: "Atlas", owner: "Platform team" },
  });

  return (
    <Stack width={672} shrink>
      <Form
        form={form}
        extension="horizontal-form"
        layout="horizontal"
        onSubmit={(values) => setSubmitted(values)}
      >
        <Form.Fields>
          <Form.Input name="project" label="Project" />
          <Form.Input
            name="owner"
            label="Owner"
            description="Team responsible for this project."
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Update</Button>
        </Form.Actions>
        {submitted ? (
          <Typography.Text as="div" size="xs" role="status">
            {JSON.stringify(submitted, null, 2)}
          </Typography.Text>
        ) : null}
      </Form>
    </Stack>
  );
}
