import {
  Button,
  Form,
  Stack,
  Typography,
  DescriptionList,
} from "@plugmatica/ui-kit";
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
    <Stack width={672} shrink gap="md">
      <Typography.Text as="p">
        Create a plugin workspace. Required fields block Next; Review shows the
        exact values that Finish submits. Data stays in this preview.
      </Typography.Text>
      {created ? (
        <>
          <Typography.Text as="p" role="status">
            Local preview completed for {created.name}.
          </Typography.Text>
          <Typography.Text as="div" size="xs" role="status">
            {JSON.stringify(created, null, 2)}
          </Typography.Text>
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
              <DescriptionList
                items={[
                  { label: "Name", value: draft.name },
                  { label: "Email", value: draft.email },
                  { label: "Team", value: draft.team },
                ]}
              />
              <Typography.Text as="p">
                Previous preserves your entries. Finish completes the local
                preview.
              </Typography.Text>
            </Form.Step>
          </Form.Wizard>
        </Form>
      )}
      <Typography.Text as="p" role="status">
        {message}
      </Typography.Text>
    </Stack>
  );
}
