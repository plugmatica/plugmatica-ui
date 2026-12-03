import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./Input";

describe("Input native/API contract", () => {
  it("keeps a bare native input and forwards ref, props, caller class and style", () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = render(
      <Input
        ref={ref}
        aria-label="Email"
        name="email"
        type="email"
        defaultValue="hi@example.com"
        className="consumer"
        style={{ opacity: 0.9 }}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toBe(ref.current);
    expect(container.querySelector(".pm-input-wrap")).toBeNull();
    expect(input).toHaveClass("pm-input", "consumer");
    expect(input).toHaveAttribute("data-size", "md");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveValue("hi@example.com");
    expect(input).toHaveStyle({ opacity: "0.9" });
  });
  it("passes controlled change events and all sizes", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Input aria-label="Reference" size="sm" value="A" onChange={onChange} />,
    );
    const input = screen.getByRole("textbox", { name: "Reference" });
    expect(input).toHaveAttribute("data-size", "sm");
    fireEvent.change(input, { target: { value: "B" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(
      <Input aria-label="Reference" size="md" value="B" onChange={onChange} />,
    );
    expect(input).toHaveAttribute("data-size", "md");
    rerender(
      <Input aria-label="Reference" size="lg" value="B" onChange={onChange} />,
    );
    expect(input).toHaveAttribute("data-size", "lg");
  });
  it("keeps explicit aria-invalid ahead of convenience invalid", () => {
    const { rerender } = render(<Input aria-label="Email" invalid />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    rerender(<Input aria-label="Email" invalid aria-invalid={false} />);
    expect(input).toHaveAttribute("aria-invalid", "false");
    rerender(<Input aria-label="Email" invalid={false} />);
    expect(input).not.toHaveAttribute("aria-invalid");
  });
  it("preserves native disabled/read-only state", () => {
    const { rerender } = render(
      <Input aria-label="Account" disabled aria-describedby="help" />,
    );
    const input = screen.getByRole("textbox", { name: "Account" });
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("aria-describedby", "help");
    rerender(<Input aria-label="Account" readOnly defaultValue="Readonly" />);
    expect(input).not.toBeDisabled();
    expect(input).toHaveAttribute("readonly");
  });
  it("marks decorative affixes hidden and leaves named action interactive", () => {
    const click = vi.fn();
    const { container } = render(
      <Input
        aria-label="Search"
        wrapperClassName="custom"
        prefix={<span>Find</span>}
        suffix=".app"
        endAction={
          <button type="button" aria-label="Clear" onClick={click}>
            X
          </button>
        }
      />,
    );
    const wrapper = container.querySelector(".pm-input-wrap");
    expect(wrapper).toHaveClass("custom");
    expect(wrapper).toHaveAttribute("data-has-prefix");
    expect(wrapper).toHaveAttribute("data-has-suffix");
    expect(wrapper).toHaveAttribute("data-has-end-action");
    expect(
      wrapper?.querySelectorAll('.pm-input-affix[aria-hidden="true"]'),
    ).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(click).toHaveBeenCalledTimes(1);
  });
  it("retains numeric zero nodes in every supplied adornment slot", () => {
    const { container } = render(
      <Input
        aria-label="Count"
        prefix={0}
        suffix={0}
        startAction={0}
        endAction={0}
      />,
    );
    const wrapper = container.querySelector(".pm-input-wrap");
    expect(wrapper).not.toBeNull();
    for (const slot of ["prefix", "suffix", "start-action", "end-action"]) {
      expect(wrapper).toHaveAttribute(`data-has-${slot}`);
    }
    for (const slot of ["prefix", "suffix", "start-action", "end-action"]) {
      expect(wrapper?.querySelector(`.pm-input-${slot}`)).toHaveTextContent(
        "0",
      );
    }
  });
  it("does not add wrappers for empty/false adornments", () => {
    const { container } = render(
      <Input aria-label="Empty" prefix={null} suffix="" startAction={false} />,
    );
    expect(container.querySelector(".pm-input-wrap")).toBeNull();
  });
});
