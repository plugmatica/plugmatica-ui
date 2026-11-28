import { useState } from "react";
import { Button, Form } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type Preferences = {
  environment: string;
  notifications: boolean;
  enabled: boolean;
  priority: string;
  confidence: number[];
};

export default function FormControlsDemo() {
  const [submitted, setSubmitted] = useState<unknown>(null);
  const form = useForm<Preferences>({
    defaultValues: {
      environment: "production",
      notifications: true,
      enabled: true,
      priority: "normal",
      confidence: [60],
    },
  });

  return (
    <Form
      form={form}
      extension="rich-controls"
      onSubmit={(values) => setSubmitted(values)}
      className="max-w-xl"
    >
      <Form.Fields>
        <Form.Select
          name="environment"
          label="Environment"
          options={[
            { label: "Development", value: "development" },
            { label: "Staging", value: "staging" },
            { label: "Production", value: "production" },
          ]}
        />
        <Form.Checkbox
          name="notifications"
          label="Send deployment notifications"
        />
        <Form.Switch name="enabled" label="Integration enabled" />
        <Form.Radio
          name="priority"
          label="Default priority"
          options={[
            { label: "Low", value: "low" },
            { label: "Normal", value: "normal" },
            { label: "High", value: "high" },
          ]}
        />
        <Form.Slider
          name="confidence"
          label="Confidence threshold"
          min={0}
          max={100}
          step={10}
        />
      </Form.Fields>
      <Form.Actions>
        <Button type="submit">Save preferences</Button>
      </Form.Actions>
      {submitted ? (
        <pre role="status">{JSON.stringify(submitted, null, 2)}</pre>
      ) : null}
    </Form>
  );
}
