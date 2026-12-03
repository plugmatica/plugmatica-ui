import { Button, Checkbox, Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
type Values = { name: string };
export default function AsyncSubmitDemo() {
  const form = useForm<Values>({ defaultValues: { name: "Northwind" } });
  const [fail, setFail] = React.useState(true);
  const [saved, setSaved] = React.useState<Values | null>(null);
  return (
    <Stack shrink gap="md">
      <Typography.Text as="p">
        Save has a visible pending state. Simulate a failure, then retry; a
        successful save establishes the new reset baseline.
      </Typography.Text>
      <Checkbox
        checked={fail}
        onCheckedChange={(checked) => setFail(checked === true)}
        label="Simulate failed save"
      />
      <Form
        form={form}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          if (fail)
            throw new Error("Save failed. Disable the simulation and retry.");
          setSaved(values);
          form.reset(values);
        }}
      >
        <Form.Input name="name" label="Customer name" required />
        <Form.Actions>
          <Button type="submit" loading={form.formState.isSubmitting}>
            Save customer
          </Button>
          <Button
            type="reset"
            variant="outlined"
            disabled={form.formState.isSubmitting}
          >
            Discard changes
          </Button>
        </Form.Actions>
      </Form>
      <Typography.Text as="p" role="status">
        {saved ? `Saved ${saved.name}.` : "No customer saved yet."}
      </Typography.Text>
    </Stack>
  );
}
