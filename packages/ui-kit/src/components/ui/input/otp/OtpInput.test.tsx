import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { OtpInput } from "./OtpInput";

describe("OtpInput", () => {
  it("uses value/defaultValue/onValueChange for its semantic value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <OtpInput length={4} value="12" onValueChange={onValueChange} />,
    );

    expect(
      screen.getByRole("group", { name: "One-time password" }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("One-time password, digit 1 of 4"),
    ).toHaveValue("1");
    expect(
      screen.getByLabelText("One-time password, digit 2 of 4"),
    ).toHaveValue("2");

    rerender(<OtpInput length={4} value="34" onValueChange={onValueChange} />);
    expect(
      screen.getByLabelText("One-time password, digit 1 of 4"),
    ).toHaveValue("3");
    expect(
      screen.getByLabelText("One-time password, digit 2 of 4"),
    ).toHaveValue("4");

    await user.click(screen.getByLabelText("One-time password, digit 3 of 4"));
    await user.type(
      screen.getByLabelText("One-time password, digit 3 of 4"),
      "5",
    );
    expect(onValueChange).toHaveBeenCalled();
  });

  it("normalizes pasted input and blocks edits while disabled", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <OtpInput length={4} defaultValue="" onValueChange={onValueChange} />,
    );

    fireEvent.paste(screen.getByLabelText("One-time password, digit 1 of 4"), {
      clipboardData: { getData: () => "12a3" },
    });
    expect(onValueChange).toHaveBeenCalledWith("123");

    rerender(
      <OtpInput
        length={4}
        value="123"
        disabled
        onValueChange={onValueChange}
      />,
    );
    expect(
      screen.getByLabelText("One-time password, digit 1 of 4"),
    ).toBeDisabled();
  });
});

describe("OtpInput keyboard, gap and character contracts", () => {
  it("does not steal Tab focus from a later empty cell", async () => {
    const user = userEvent.setup();
    render(<OtpInput length={4} aria-label="Code" />);
    const first = screen.getByLabelText("Code, digit 1 of 4");
    const second = screen.getByLabelText("Code, digit 2 of 4");
    await user.click(first);
    await user.tab();
    expect(second).toHaveFocus();
  });

  it("mirrors physical arrow navigation in RTL", () => {
    render(<div dir="rtl"><OtpInput length={4} defaultValue="1234" aria-label="Code" /></div>);
    const second = screen.getByLabelText("Code, digit 2 of 4");
    second.focus();
    fireEvent.keyDown(second, { key: "ArrowLeft" });
    expect(screen.getByLabelText("Code, digit 3 of 4")).toHaveFocus();
  });

  it("filters non-alphanumeric pasted characters and respects the group value", () => {
    const onValueChange = vi.fn();
    render(<OtpInput length={6} alphanumeric aria-label="Invitation code" onValueChange={onValueChange} />);
    fireEvent.paste(screen.getByLabelText("Invitation code, character 1 of 6"), {
      clipboardData: { getData: () => "a7- B9!" },
    });
    expect(onValueChange).toHaveBeenCalledWith("a7B9");
  });
});
