import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm, useWatch } from "react-hook-form";
import { describe, expect, it } from "vitest";

import {
  UiExtensionRuntimeProvider,
  type UiExtensionOperationRequest,
  type UiExtensionRuntime,
  type UiExtensionSurfaceDescriptor,
} from "../../extensions";
import { Grid } from "../layout/grid/Grid";
import { Button } from "../ui/button/Button";
import { Form } from "./Form";
import { FormFieldWrapper } from "./FormField";

function Harness() {
  const form = useForm({ defaultValues: { name: "" } });

  return (
    <Form
      {...{
        __pmExtension: {
          key: "records.editor",
          surface: "form",
          contract: { id: "plugmatica.ui.form", version: "1.0.0" },
          scope: null,
        },
      }}
      form={form}
      onSubmit={() => undefined}
    >
      <Form.Input name="name" label="Name" />
    </Form>
  );
}

describe("Managed form layout", () => {
  it("keeps help and validation in the control column while preserving label associations and submitted values", async () => {
    let submitted: { owner: string } | undefined;
    function HorizontalHarness() {
      const form = useForm<{ owner: string }>({ defaultValues: { owner: "" } });
      return (
        <Form
          form={form}
          layout="horizontal"
          onSubmit={(values) => {
            submitted = values;
          }}
        >
          <Form.Fields>
            <Form.Input
              name="owner"
              label="Owner"
              description="Responsible team."
              required
            />
          </Form.Fields>
          <Form.Actions>
            <Button type="submit">Save</Button>
          </Form.Actions>
        </Form>
      );
    }
    const user = userEvent.setup();
    render(<HorizontalHarness />);
    const input = screen.getByRole("textbox", { name: "Owner" });
    const label = screen.getByText("Owner");
    const help = screen.getByText("Responsible team.");
    const body = input.closest(".pm-form-field-body");
    expect(body).not.toBeNull();
    expect(body).toContainElement(help);
    expect(label.closest(".pm-form-field-label-group")).not.toBeNull();
    expect(body).not.toContainElement(label);
    await user.click(screen.getByRole("button", { name: "Save" }));
    const error = await screen.findByText("This field is required");
    expect(body).toContainElement(error);
    expect(input.getAttribute("aria-describedby")?.split(" ")).toEqual(
      expect.arrayContaining([help.id, error.id]),
    );
    await user.type(input, "Platform");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(submitted).toEqual({ owner: "Platform" }));
  });
});

describe("FormField extension operations", () => {
  it("shows and validates required fields consistently when rules conflict", async () => {
    function RequiredHarness() {
      const form = useForm<{ reference: string }>({
        defaultValues: { reference: "" },
      });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <FormFieldWrapper<{ reference: string }, "reference">
            name="reference"
            label="Reference"
            required
            rules={{ required: false }}
            render={({ field }) => <input {...field} />}
          />
          <Button type="submit">Save</Button>
        </Form>
      );
    }
    const user = userEvent.setup();
    render(<RequiredHarness />);
    expect(screen.getByLabelText("Reference")).toHaveAttribute(
      "aria-required",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("This field is required"),
    ).toBeInTheDocument();
  });

  it("merges a child input's aria-describedby with help and error IDs", async () => {
    function HarnessWithHints() {
      const form = useForm<{ reference: string }>({
        defaultValues: { reference: "" },
      });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <FormFieldWrapper<{ reference: string }, "reference">
            name="reference"
            label="Reference"
            description="Use the expected reference format."
            required
            render={({ field }) => (
              <input {...field} aria-describedby="external-instructions" />
            )}
          />
          <p id="external-instructions">External instructions</p>
          <Button type="submit">Validate</Button>
        </Form>
      );
    }
    const user = userEvent.setup();
    render(<HarnessWithHints />);
    const input = screen.getByLabelText("Reference");
    expect(input.getAttribute("aria-describedby")).toContain(
      "external-instructions",
    );
    expect(input.getAttribute("aria-describedby")).toContain(
      "form-item-description",
    );
    await user.click(screen.getByRole("button", { name: "Validate" }));
    await screen.findByText("This field is required");
    expect(input.getAttribute("aria-describedby")).toContain(
      "form-item-message",
    );
  });

  it("marks rules.required-only controls as required to assistive technology", () => {
    function RequiredByRuleHarness() {
      const form = useForm<{ reference: string }>({
        defaultValues: { reference: "" },
      });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <FormFieldWrapper<{ reference: string }, "reference">
            name="reference"
            label="Reference"
            rules={{ required: "Enter a reference." }}
            render={({ field }) => <input {...field} />}
          />
        </Form>
      );
    }
    render(<RequiredByRuleHarness />);
    expect(screen.getByLabelText("Reference")).toHaveAttribute(
      "aria-required",
      "true",
    );
  });

  it("resolves compiler-relative field metadata under the owning form namespace", async () => {
    const registered: UiExtensionSurfaceDescriptor[] = [];
    const runtime: UiExtensionRuntime = {
      registerSurface: (descriptor) => {
        registered.push(descriptor);
      },
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    function RelativeFieldHarness() {
      const form = useForm({ defaultValues: { customerPid: "" } });
      return (
        <UiExtensionRuntimeProvider runtime={runtime}>
          <Form
            {...{
              __pmExtension: {
                key: "contact.create.form",
                surface: "form",
                contract: { id: "plugmatica.ui.form", version: "1.0.0" },
                scope: null,
              },
            }}
            form={form}
            onSubmit={() => undefined}
          >
            <Form.Select
              {...{
                __pmExtension: {
                  key: "customerPid",
                  surface: "field",
                  contract: {
                    id: "plugmatica.ui.form-field",
                    version: "1.0.0",
                  },
                  scope: null,
                },
              }}
              name="customerPid"
              options={[]}
            />
          </Form>
        </UiExtensionRuntimeProvider>
      );
    }

    render(<RelativeFieldHarness />);

    await waitFor(() =>
      expect(registered).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            surface: "field",
            surfaceKey: "contact.create.form.customerPid",
          }),
        ]),
      ),
    );
  });
  it("resolves compiler-relative container and action metadata through an owning form", async () => {
    const registered: UiExtensionSurfaceDescriptor[] = [];
    const runtime: UiExtensionRuntime = {
      registerSurface: (descriptor) => {
        registered.push(descriptor);
      },
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    function RelativeSectionHarness() {
      const form = useForm({ defaultValues: { email: "" } });
      return (
        <UiExtensionRuntimeProvider runtime={runtime}>
          <Form
            {...{
              __pmExtension: {
                key: "contact.create.form",
                surface: "form",
                contract: { id: "plugmatica.ui.form", version: "1.0.0" },
                scope: null,
              },
            }}
            form={form}
            onSubmit={() => undefined}
          >
            <Grid
              {...{
                __pmExtension: {
                  key: "layout",
                  surface: "grid",
                  contract: { id: "plugmatica.ui.grid", version: "1.0.0" },
                  scope: null,
                },
              }}
            >
              <Button
                {...{
                  __pmExtension: {
                    key: "submit",
                    surface: "action",
                    contract: { id: "plugmatica.ui.action", version: "1.0.0" },
                    scope: null,
                    operation: "click",
                  },
                }}
                type="submit"
              >
                Save
              </Button>
            </Grid>
          </Form>
        </UiExtensionRuntimeProvider>
      );
    }

    render(<RelativeSectionHarness />);

    await waitFor(() => {
      expect(registered).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            surface: "grid",
            surfaceKey: "contact.create.form.layout",
          }),
          expect.objectContaining({
            surface: "action",
            surfaceKey: "contact.create.form.layout.submit",
          }),
        ]),
      );
    });
  });

  it("does not let an older async change overwrite a newer value", async () => {
    let releaseFirstChange: (() => void) | undefined;

    const runtime: UiExtensionRuntime = {
      registerSurface: () => undefined,
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async <TPayload, TResult>(
        request: UiExtensionOperationRequest<TPayload, TResult>,
      ) => {
        const payload = request.payload as { value?: unknown };

        if (request.operation === "change" && payload.value === "first") {
          await new Promise<void>((resolve) => {
            releaseFirstChange = resolve;
          });
        }

        return {
          status: "completed",
          execution: "owner",
          result: await request.execute(request.payload),
        };
      },
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
    };

    render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <Harness />
      </UiExtensionRuntimeProvider>,
    );

    const input = screen.getByLabelText("Name");
    fireEvent.change(input, { target: { value: "first" } });
    fireEvent.change(input, { target: { value: "second" } });

    await waitFor(() => expect(input).toHaveValue("second"));

    await act(async () => {
      releaseFirstChange?.();
    });

    expect(input).toHaveValue("second");
  });
  it("associates labels, descriptions, required state, and errors with the control", async () => {
    function AccessibleHarness() {
      const form = useForm({ defaultValues: { name: "" } });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Input
            name="name"
            label="Name"
            description="Use the legal customer name."
            required
          />
          <button type="submit">Save</button>
        </Form>
      );
    }

    render(<AccessibleHarness />);
    const input = screen.getByLabelText("Name");
    const description = screen.getByText("Use the legal customer name.");

    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-describedby", description.id);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const message = await screen.findByRole("alert");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toEqual(
      expect.arrayContaining([description.id, message.id]),
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
  it("keeps radio and switch values bound through their shared field lifecycle", async () => {
    function MixedControls() {
      const form = useForm({
        defaultValues: { choice: "alpha", enabled: false },
      });
      const values = useWatch({ control: form.control });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Radio
            name="choice"
            label="Mode"
            options={[
              { label: "Alpha", value: "alpha" },
              { label: "Beta", value: "beta" },
            ]}
          />
          <Form.Switch name="enabled" label="Enabled" />
          <output>{`${values.choice}:${values.enabled}`}</output>
        </Form>
      );
    }

    render(<MixedControls />);
    expect(screen.getByText("alpha:false")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Beta" }));
    await waitFor(() =>
      expect(screen.getByText("beta:false")).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("switch", { name: "Enabled" }));
    await waitFor(() =>
      expect(screen.getByText("beta:true")).toBeInTheDocument(),
    );
  });

  it("uses the visible Form label to name compound controls", () => {
    function CompoundHarness() {
      const form = useForm({ defaultValues: { threshold: [25] } });
      return (
        <Form form={form} onSubmit={async () => undefined}>
          <Form.Slider
            name="threshold"
            label="Approval threshold"
            description="Choose the percentage required for approval."
            max={100}
          />
        </Form>
      );
    }

    render(<CompoundHarness />);
    const slider = screen.getByRole("slider", { name: "Approval threshold" });
    const description = screen.getByText(
      "Choose the percentage required for approval.",
    );

    expect(slider).toHaveAttribute("aria-describedby", description.id);
  });
});
