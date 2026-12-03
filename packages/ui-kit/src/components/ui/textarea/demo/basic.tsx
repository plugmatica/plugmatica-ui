import * as React from "react";
import { useForm } from "react-hook-form";
import { Button, Form, Stack, Textarea, Typography } from "@plugmatica/ui-kit";

export default function App() {
  const fieldId = React.useId();
  const form = useForm<{ message: string }>({ defaultValues: { message: "" } });
  const message = form.watch("message");
  const [preview, setPreview] = React.useState("");
  return (
    <Stack width={448}>
      <Form
        form={form}
        onSubmit={(values) => setPreview(values.message.trim())}
      >
        <Stack gap="md">
          <Typography.Text
            as="label"
            htmlFor={fieldId}
            size="sm"
            weight="medium"
          >
            Message
          </Typography.Text>
          <Textarea
            id={fieldId}
            name="message"
            value={message}
            onChange={(event) => {
              form.setValue("message", event.target.value);
              setPreview("");
            }}
            placeholder="Write a message for your team…"
            required
            rows={3}
          />
          <Stack direction="row">
            <Button type="submit" variant="outlined">
              Preview message
            </Button>
          </Stack>
          {preview && (
            <Stack role="status" gap="none">
              {`Local preview: ${preview}`.split("\n").map((line, index) => (
                <Typography.Text key={index} as="p" size="sm">
                  {line || "\u00a0"}
                </Typography.Text>
              ))}
            </Stack>
          )}
        </Stack>
      </Form>
    </Stack>
  );
}
