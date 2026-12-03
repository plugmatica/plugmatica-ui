import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { describe, expect, it } from "vitest";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
} from "../../extensions";
import { Form } from "./Form";

function Harness({
  format = "date-only",
  disabled = false,
}: {
  format?: "date" | "date-only";
  disabled?: boolean;
}) {
  const form = useForm<{ date?: Date | string }>({
    defaultValues: {
      date: format === "date-only" ? "2026-10-30" : new Date(2026, 9, 30),
    },
  });
  const value = useWatch({ control: form.control, name: "date" });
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
      <Form.DatePicker
        name="date"
        label="Delivery date"
        description="Calendar date, not an instant"
        valueFormat={format}
        clearable
        disabled={disabled}
      />
      <output>
        {value instanceof Date
          ? "Date:" + value.getDate()
          : "string:" + (value ?? "undefined")}
      </output>
      <button type="button" onClick={() => form.setFocus("date")}>
        Focus date
      </button>
    </Form>
  );
}

describe("Form.DatePicker calendar-date mode", () => {
  it("keeps date-only strings and clears through the form-owned change operation", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByText("string:2026-10-30")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Delivery date" }));
    await user.click(
      screen.getByRole("button", { name: /Saturday, 31 October 2026/i }),
    );
    await waitFor(() =>
      expect(screen.getByText("string:2026-10-31")).toBeTruthy(),
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(screen.getByText("string:")).toBeTruthy());
    expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Focus date" }));
    expect(screen.getByRole("button", { name: "Delivery date" })).toHaveFocus();
  });
  it("preserves the value when the field change hook cancels clearing", async () => {
    const changes: unknown[] = [];
    const runtime: UiExtensionRuntime = {
      registerSurface: () => undefined,
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async (request) => {
        if (request.operation === "change") {
          changes.push(request.payload);
          return { status: "cancelled", execution: "none", result: undefined };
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
    const user = userEvent.setup();
    render(
      <UiExtensionRuntimeProvider runtime={runtime}>
        <Harness />
      </UiExtensionRuntimeProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() =>
      expect(changes).toEqual([expect.objectContaining({ value: "" })]),
    );
    expect(screen.getByText("string:2026-10-30")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear" })).not.toBeDisabled();
  });
  it("retains Date-valued forms by default and disables both controls", () => {
    render(<Harness format="date" disabled />);
    expect(screen.getByText("Date:30")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Delivery date" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
  });
});
