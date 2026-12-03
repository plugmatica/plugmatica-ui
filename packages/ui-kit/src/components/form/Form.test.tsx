import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../extensions";
import { Button } from "../ui/button";
import { Form } from "./Form";

function ValidationHarness() {
  const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
  return (
    <Form form={form} onSubmit={async () => undefined}>
      <Form.ErrorSummary />
      <Form.Input name="name" label="Name" required />
      <Button type="submit">Save</Button>
    </Form>
  );
}

describe("Form production contract", () => {
  it("renders an error summary that focuses the invalid field", async () => {
    const user = userEvent.setup();
    render(<ValidationHarness />);

    await user.click(screen.getByRole("button", { name: "Save" }));
    const summaryLink = await screen.findByRole("button", {
      name: "This field is required",
    });

    await user.click(summaryLink);
    expect(screen.getByLabelText("Name")).toHaveFocus();
  });

  it("subscribes to validation errors even when the form owner does not observe error state", async () => {
    render(<ValidationHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const summaryLink = await screen.findByRole("button", {
      name: "This field is required",
    });
    fireEvent.click(summaryLink);
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
  });

  it("renders root.server errors as announcements, not links to nonexistent fields", async () => {
    function Harness() {
      const form = useForm<{ name: string }>({
        defaultValues: { name: "Northwind" },
      });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <Form.ErrorSummary />
          <Form.Input name="name" label="Name" />
          <Button
            type="button"
            onClick={() =>
              form.setError("root.server", {
                type: "server",
                message: "Service unavailable, please retry.",
              })
            }
          >
            Simulate service error
          </Button>
        </Form>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);
    await user.click(
      screen.getByRole("button", { name: "Simulate service error" }),
    );
    expect(
      await screen.findByText("Service unavailable, please retry."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Service unavailable, please retry.",
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("guards async submit from duplicate execution", async () => {
    let release: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );

    function Harness() {
      const form = useForm<{ name: string }>({
        defaultValues: { name: "Northwind" },
      });
      return (
        <Form form={form} onSubmit={onSubmit}>
          <Form.Input name="name" label="Name" />
          <Button type="submit">Save</Button>
        </Form>
      );
    }

    render(<Harness />);
    const save = screen.getByRole("button", { name: "Save" });
    fireEvent.click(save);
    fireEvent.click(save);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    release?.();
  });

  it("resets only after a completed submit when resetOnSuccess is enabled", async () => {
    function Harness() {
      const form = useForm<{ name: string }>({
        defaultValues: { name: "Northwind" },
      });
      return (
        <Form form={form} resetOnSuccess onSubmit={async () => undefined}>
          <Form.Input name="name" label="Name" />
          <Button type="submit">Save</Button>
        </Form>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByLabelText("Name");
    await user.clear(input);
    await user.type(input, "Contoso");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(input).toHaveValue("Northwind"));
  });

  it("validates the current wizard step and focuses its first invalid field", async () => {
    function Harness() {
      const form = useForm<{ name: string; team: string }>({
        defaultValues: { name: "", team: "" },
      });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Wizard>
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
      );
    }

    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(
      screen.queryByRole("textbox", { name: "Team" }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Name"), "Ada");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(
      await screen.findByRole("textbox", { name: "Team" }),
    ).toBeInTheDocument();
  });

  it("uses stable step keys for controlled wizard state", async () => {
    const onCurrentStepChange = vi.fn();

    function Harness() {
      const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Wizard
            currentStep="review"
            onCurrentStepChange={onCurrentStepChange}
          >
            <Form.Step stepKey="identity" title="Identity">
              <span>Identity content</span>
            </Form.Step>
            <Form.Step stepKey="review" title="Review">
              <span>Review content</span>
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByText("Review content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onCurrentStepChange).toHaveBeenCalledWith("identity");
  });
  it("guards wizard navigation from duplicate async transitions", async () => {
    let release: (() => void) | undefined;
    const onCurrentStepChange = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );

    function Harness() {
      const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Wizard onCurrentStepChange={onCurrentStepChange}>
            <Form.Step stepKey="identity" title="Identity">
              <span>Identity content</span>
            </Form.Step>
            <Form.Step stepKey="review" title="Review">
              <span>Review content</span>
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }

    render(<Harness />);
    const next = screen.getByRole("button", { name: "Next" });
    fireEvent.click(next);
    fireEvent.click(next);

    await waitFor(() => expect(onCurrentStepChange).toHaveBeenCalledTimes(1));
    release?.();
  });

  it("keeps the current wizard step when an extension hook cancels navigation", async () => {
    const runtime: UiExtensionRuntime = {
      registerSurface: () => undefined,
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async (request) =>
        request.operation === "next"
          ? { status: "cancelled", execution: "none", result: undefined }
          : {
              status: "completed",
              execution: "owner",
              result: await request.execute(request.payload),
            },
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    function Harness() {
      const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
      return (
        <UiExtensionRuntimeProvider runtime={runtime}>
          <Form form={form} onSubmit={async () => undefined}>
            <Form.Wizard
              {...{
                __pmExtension: {
                  key: "customer.create",
                  surface: "wizard",
                  contract: { id: "plugmatica.ui.wizard", version: "1.0.0" },
                  scope: null,
                },
              }}
            >
              <Form.Step stepKey="identity" title="Identity">
                <span>Identity content</span>
              </Form.Step>
              <Form.Step stepKey="review" title="Review">
                <span>Review content</span>
              </Form.Step>
            </Form.Wizard>
          </Form>
        </UiExtensionRuntimeProvider>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Identity content")).toBeInTheDocument();
    expect(screen.queryByText("Review content")).not.toBeInTheDocument();
  });
});

describe("bounded form composition", () => {
  it("supports a fill layout and safe submit-error copy without forwarding custom props", async () => {
    function Harness() {
      const form = useForm<{ name: string }>({
        defaultValues: { name: "Northwind" },
      });
      return (
        <Form
          form={form}
          fill
          submitErrorMessage="Please try again"
          onSubmit={async () => {
            throw new Error("private SQL");
          }}
        >
          <Form.Input name="name" label="Name" />
          <Button type="submit">Save</Button>
        </Form>
      );
    }
    const { container } = render(<Harness />);
    expect(container.querySelector('form[data-fill="true"]')).not.toBeNull();
    expect(
      container.querySelector("form")?.hasAttribute("submitErrorMessage"),
    ).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please try again",
    );
    expect(screen.queryByText("private SQL")).toBeNull();
  });
});
describe("component interaction regressions", () => {
  it("routes Enter through wizard validation and submits once on Finish", async () => {
    const submit = vi.fn();
    function Harness() {
      const form = useForm({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={submit}>
          <Form.Wizard>
            <Form.Step
              stepKey="name"
              title="Identity"
              validationFields={["name"]}
            >
              <Form.Input name="name" label="Name" required />
            </Form.Step>
            <Form.Step stepKey="review" title="Review" validationFields={[]}>
              <p>Review values</p>
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await userEvent.type(screen.getByLabelText("Name"), "Northwind{Enter}");
    expect(await screen.findByText("Review values")).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    expect(submit.mock.calls[0][0]).toEqual({ name: "Northwind" });
  });

  it("shows failed wizard completion and permits retry", async () => {
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValue(undefined);
    function Harness() {
      const form = useForm({ defaultValues: {} });
      return (
        <Form form={form} onSubmit={submit}>
          <Form.Wizard>
            <Form.Step stepKey="review" title="Review" validationFields={[]}>
              Ready
            </Form.Step>
          </Form.Wizard>
        </Form>
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Offline");
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
