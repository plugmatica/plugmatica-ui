import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { PasswordInput } from "./PasswordInput";

describe("PasswordInput", () => {
  it("reveals and hides without changing or submitting the value", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <label htmlFor="password">Password</label>
        <PasswordInput
          id="password"
          defaultValue="secret"
          onChange={onChange}
        />
      </form>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    const reveal = screen.getByRole("button", { name: "Show password" });
    expect(reveal).toHaveAttribute("aria-pressed", "false");
    await user.click(reveal);
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("secret");
    expect(
      screen.getByRole("button", { name: "Hide password" }),
    ).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps the custom stable toggle label and forwards refs", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(
      <PasswordInput
        ref={ref}
        aria-label="Credential"
        toggleLabel="Password visibility"
        readOnly
        defaultValue="readonly"
      />,
    );
    expect(ref.current).toBe(screen.getByLabelText("Credential"));
    fireEvent.click(
      screen.getByRole("button", { name: "Password visibility" }),
    );
    expect(ref.current?.type).toBe("text");
    expect(
      screen.getByRole("button", { name: "Password visibility" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("disables both the input and visibility toggle", () => {
    render(
      <PasswordInput
        aria-label="Locked password"
        disabled
        defaultValue="secret"
      />,
    );
    expect(screen.getByLabelText("Locked password")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Show password" }),
    ).toBeDisabled();
  });
});
