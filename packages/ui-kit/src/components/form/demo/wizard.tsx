import { Button, Form } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";

type Values = { name: string; email: string; team: string };
const defaults: Values = { name: "", email: "", team: "" };

export default function OnboardingDemo() {
  const form = useForm<Values>({ defaultValues: defaults });
  const draft = useWatch({ control: form.control });
  const [created, setCreated] = React.useState<Values | null>(null);
  const [generation, setGeneration] = React.useState(0);
  const [message, setMessage] = React.useState("");
  return (
    <div className="max-w-2xl space-y-4">
      <p>
        Create a plugin workspace. Required fields block Next; Review shows the
        exact values that Finish submits. Data stays in this preview.
      </p>
      {created ? (
        <>
          <p role="status">Local preview completed for {created.name}.</p>
          <pre>{JSON.stringify(created, null, 2)}</pre>
          <Button
            onClick={() => {
              form.reset(defaults);
              setCreated(null);
            }}
          >
            Create another workspace
          </Button>
        </>
      ) : (
        <Form
          form={form}
          extension="workspace.create"
          onSubmit={(values) => setCreated(values)}
        >
          <Form.Wizard<Values>
            key={generation}
            onCancel={() => {
              form.reset(defaults);
              setGeneration((value) => value + 1);
              setMessage("Draft discarded.");
            }}
          >
            <Form.Step
              stepKey="identity"
              title="Identity"
              validationFields={["name", "email"]}
            >
              <Form.Fields>
                <Form.Input name="name" label="Name" required />
                <Form.Input
                  name="email"
                  label="Email"
                  required
                  rules={{
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address.",
                    },
                  }}
                />
              </Form.Fields>
            </Form.Step>
            <Form.Step stepKey="team" title="Team" validationFields={["team"]}>
              <Form.Input name="team" label="Team" required />
            </Form.Step>
            <Form.Step stepKey="review" title="Review" validationFields={[]}>
              <dl>
                <dt>Name</dt>
                <dd>{draft.name}</dd>
                <dt>Email</dt>
                <dd>{draft.email}</dd>
                <dt>Team</dt>
                <dd>{draft.team}</dd>
              </dl>
              <p>
                Previous preserves your entries. Finish completes the local preview.
              </p>
            </Form.Step>
          </Form.Wizard>
        </Form>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
