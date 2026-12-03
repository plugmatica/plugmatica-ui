import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { Form } from "./Form";

describe("Form.Wizard stable step identity", () => {
  it("rejects duplicate stepKeys before navigation can target the wrong step", () => {
    function Harness() {
      const form = useForm({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <Form.Wizard>
            <Form.Step stepKey="duplicate" title="First">
              First
            </Form.Step>
            <Form.Step stepKey="duplicate" title="Second">
              Second
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }
    expect(() => render(<Harness />)).toThrow(/duplicate: duplicate/);
  });

  it("rejects arbitrary children even when they declare a stepKey prop", () => {
    function Impostor({ stepKey }: { stepKey: string }) {
      return <div data-step={stepKey}>Impostor</div>;
    }
    function Harness() {
      const form = useForm({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <Form.Wizard>
            <Impostor stepKey="impostor" />
          </Form.Wizard>
        </Form>
      );
    }
    expect(() => render(<Harness />)).toThrow(/Form.Step elements/);
  });

  it("announces the active step group and retains step navigation", async () => {
    const onStep = vi.fn();
    function Harness() {
      const form = useForm({ defaultValues: { name: "valid" } });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <Form.Wizard onCurrentStepChange={onStep}>
            <Form.Step
              stepKey="identity"
              title="Identity"
              validationFields={[]}
            >
              <span>Check your identity</span>
            </Form.Step>
            <Form.Step stepKey="review" title="Review" validationFields={[]}>
              <span>Review your entry</span>
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByRole("group", { name: "Identity" })).toHaveTextContent(
      "Check your identity",
    );
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onStep).toHaveBeenCalledWith("review");
    expect(
      await screen.findByRole("group", { name: "Review" }),
    ).toHaveTextContent("Review your entry");
  });
});
