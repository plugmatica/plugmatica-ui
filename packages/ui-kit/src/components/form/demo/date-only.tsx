import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";

type Dates = { renewal: string };

export default function DateOnlyFormDemo() {
  const form = useForm<Dates>({ defaultValues: { renewal: "2026-10-30" } });
  const [submitted, setSubmitted] = React.useState("");

  return (
    <Stack width={576} shrink gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        A date-only value stays a YYYY-MM-DD string. Select another calendar
        date, clear it, or reset to the initial date; no UTC conversion occurs.
      </Typography.Text>
      <Form
        form={form}
        onSubmit={(values) => setSubmitted(values.renewal || "(cleared)")}
      >
        <Form.Fields>
          <Form.DatePicker
            name="renewal"
            label="Renewal date"
            valueFormat="date-only"
            clearable
          />
        </Form.Fields>
        <Form.Actions>
          <Button type="submit">Save date</Button>
          <Button type="reset" variant="outlined">
            Reset date
          </Button>
        </Form.Actions>
      </Form>
      <Typography.Text as="p" role="status">
        {submitted ? `Submitted date: ${submitted}` : "No date submitted."}
      </Typography.Text>
    </Stack>
  );
}
