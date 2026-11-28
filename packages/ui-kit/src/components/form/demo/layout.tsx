import { useState } from "react";
import { Button, Form } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type SettingsValues = { project: string; owner: string };

export default function FormLayoutDemo() {
  const [submitted, setSubmitted] = useState<unknown>(null);
  const form = useForm<SettingsValues>({
    defaultValues: { project: "Atlas", owner: "Platform team" },
  });

  return (
    <Form
      form={form}
      extension="horizontal-form"
      layout="horizontal"
      onSubmit={(values) => setSubmitted(values)}
      className="max-w-2xl"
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
        <pre role="status">{JSON.stringify(submitted, null, 2)}</pre>
      ) : null}
    </Form>
  );
}
