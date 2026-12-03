import * as React from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Form,
  Grid,
  Input,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

export default function GridTracksDemo() {
  const form = useForm<{ value: string }>({ defaultValues: { value: "18" } });
  const field = form.register("value");
  const [applied, setApplied] = React.useState<string | null>(null);
  const fieldId = React.useId();
  const helpId = React.useId();

  return (
    <Form
      form={form}
      onSubmit={(values) => setApplied(values.value)}
      aria-label="Structured grid editing example"
    >
      <Stack gap="md">
        <Grid tracks={[0.4, 1, "auto"]} gap="sm" align="center">
          <Typography.Text as="label" htmlFor={fieldId}>
            Value
          </Typography.Text>
          <Input
            id={fieldId}
            aria-describedby={helpId}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
          <Button type="submit">Apply</Button>
          <Grid.Item start={2}>
            <Typography.Text as="span" id={helpId} color="muted">
              Help aligns with the input under the second track.
            </Typography.Text>
          </Grid.Item>
          <Grid.Item span="full">
            <Typography.Text as="span" color="muted">
              Full-span message:{" "}
              {applied === null
                ? "No value applied yet"
                : `Applied ${applied} to this local example`}
              .
            </Typography.Text>
          </Grid.Item>
        </Grid>
        <Typography.Text color="muted">
          Fixed tracks use 0.4fr, 1fr and an auto-sized action column.
        </Typography.Text>
      </Stack>
    </Form>
  );
}
