import { Button, Form } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
type Values = { name: string; team: string };
const defaults = { name: "", team: "" };
export default function ControlledWizardDemo() {
  const form = useForm<Values>({ defaultValues: defaults });
  const [step, setStep] = React.useState("identity");
  const [draft, setDraft] = React.useState<{
    values: Values;
    step: string;
  } | null>(null);
  const [result, setResult] = React.useState("");
  return (
    <div className="space-y-4">
      <p>
        Save a draft on either step, start over, then restore it. The owner
        restores both field values and the stable step key; it does not bypass
        Next validation.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            setDraft({ values: form.getValues(), step });
            setResult(`Draft saved at ${step}.`);
          }}
        >
          Save draft
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            form.reset(defaults);
            setStep("identity");
            setResult("Started over.");
          }}
        >
          Start over
        </Button>
        <Button
          variant="outlined"
          disabled={!draft}
          onClick={() => {
            if (draft) {
              form.reset(draft.values);
              setStep(draft.step);
              setResult("Draft restored.");
            }
          }}
        >
          Restore draft
        </Button>
      </div>
      <Form
        form={form}
        onSubmit={(values) =>
          setResult(`Created ${values.name} in ${values.team}.`)
        }
      >
        <Form.Wizard<Values> currentStep={step} onCurrentStepChange={setStep}>
          <Form.Step
            stepKey="identity"
            title="Identity"
            validationFields={["name"]}
          >
            <Form.Input name="name" label="Name" required />
          </Form.Step>
          <Form.Step stepKey="team" title="Team" validationFields={["team"]}>
            <Form.Input name="team" label="Team" required />
          </Form.Step>
        </Form.Wizard>
      </Form>
      <p role="status">{result}</p>
    </div>
  );
}
