import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { Form } from "./Form";
import { Button } from "../ui/button";

describe("Form.Select optional values", () => {
  it("renders an empty option and associates the actual trigger with label and error", async () => {
    function Harness() {
      const form = useForm({ defaultValues: { owner: "" } });
      return (
        <Form form={form} onSubmit={() => undefined}>
          <Form.Select
            name="owner"
            label="Owner"
            description="Choose an owner"
            required
            options={[
              { value: "", label: "Unassigned" },
              { value: "me", label: "Me" },
            ]}
          />
          <Button type="submit">Save</Button>
        </Form>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: "Owner" });
    expect(trigger).toHaveTextContent("Unassigned");
    expect(trigger).toHaveAccessibleDescription("Choose an owner");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /me/i }));
    expect(trigger).toHaveTextContent("Me");
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /unassigned/i }));
    expect(trigger).toHaveTextContent("Unassigned");
  });
});
