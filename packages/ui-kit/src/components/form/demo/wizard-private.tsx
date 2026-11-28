import { Form } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
import { DemoExtensionHost } from "../../../demo-support/DemoExtensionHost";

const runtime = {
  renderUi: ({ point }: { point: string }) =>
    point === "footer.actions" ? <span>Contributed audit notice</span> : null,
};

export default function WizardSemanticContributionDemo() {
  const form = useForm<{ note: string }>({ defaultValues: { note: "" } });
  const [saved, setSaved] = React.useState("");

  return (
    <div className="space-y-3">
      <p>
        A semantic wizard always exposes its standard extension topology. The
        docs host contributes the audit notice below; implementation-only flows
        should use presentational primitives instead of hiding a semantic
        wizard.
      </p>
      <Form form={form} onSubmit={(values) => setSaved(values.note)}>
        <DemoExtensionHost surface="wizard" runtime={runtime}>
          <Form.Wizard extension="notes.wizard">
            <Form.Step stepKey="note" title="Note" validationFields={["note"]}>
              <Form.Input name="note" label="Note" required />
            </Form.Step>
          </Form.Wizard>
        </DemoExtensionHost>
      </Form>
      <p role="status">{saved ? `Saved note: ${saved}` : "No note saved."}</p>
    </div>
  );
}
