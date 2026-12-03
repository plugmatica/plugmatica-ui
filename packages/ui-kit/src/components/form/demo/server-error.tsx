import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Draft = { project: string };

export default function FormServerErrorDemo() {
  const form = useForm<Draft>({
    defaultValues: { project: "Northwind portal" },
  });
  const attempts = React.useRef(0);
  const [saved, setSaved] = React.useState("");

  return (
    <Stack width={576} shrink gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        A local simulation: the first save reports a form-wide service error. It
        is announced as text, not a fake link to a field. Retry to save locally.
      </Typography.Text>
      <Form
        form={form}
        onSubmit={(values) => {
          attempts.current += 1;
          if (attempts.current === 1) {
            form.setError("root.server", {
              type: "server",
              message:
                "Demo service unavailable. Your draft is unchanged; retry Save.",
            });
            return;
          }
          setSaved(values.project);
        }}
      >
        <Form.ErrorSummary<Draft> />
        <Form.Fields>
          <Form.Input name="project" label="Project" required />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Save project</Button>
        </Form.Actions>
      </Form>
      <Typography.Text as="p" role="status">
        {saved ? `Saved locally: ${saved}` : "No draft saved yet."}
      </Typography.Text>
    </Stack>
  );
}
