import { Button, Form } from "@plugmatica/ui-kit";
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
    <div className="max-w-xl space-y-4">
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
        <pre role="status" className="rounded-md border p-3 text-xs">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
