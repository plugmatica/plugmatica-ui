import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { TimePicker, TimeRangePicker, validateMinuteStep } from "./TimePicker";

describe("TimePicker", () => {
  it("rejects invalid minute steps deterministically", () => {
    expect(() => validateMinuteStep(0)).toThrow(RangeError);
    expect(() => validateMinuteStep(7)).toThrow(RangeError);
    expect(() => validateMinuteStep(Number.NaN)).toThrow(RangeError);
    expect(validateMinuteStep(15)).toBe(15);
  });

  it("uses value/defaultValue/onValueChange semantics", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <TimePicker
        value="09:00"
        onValueChange={onValueChange}
        minuteStep={30}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("09:00");

    rerender(
      <TimePicker
        value="10:30"
        onValueChange={onValueChange}
        minuteStep={30}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("10:30");

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "11:00" }));
    expect(onValueChange).toHaveBeenCalledWith("11:00");
  });

  it("inherits Select keyboard semantics", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TimePicker
        defaultValue="09:00"
        onValueChange={onValueChange}
        minuteStep={30}
      />,
    );

    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("09:30");
  });

  it("prevents activation while disabled", async () => {
    const user = userEvent.setup();
    render(<TimePicker disabled defaultValue="09:00" />);
    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("forwards native trigger accessibility attributes", () => {
    render(
      <TimePicker
        aria-label="Shift start"
        aria-describedby="shift-help"
        defaultValue="09:00"
      />,
    );
    expect(
      screen.getByRole("combobox", { name: "Shift start" }),
    ).toHaveAttribute("aria-describedby", "shift-help");
  });
});

describe("TimePicker off-step persistence and range interactions", () => {
  it("continues to render a valid existing off-step time after step changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <TimePicker
        value="09:10"
        minuteStep={15}
        onValueChange={onValueChange}
        aria-label="Existing appointment"
      />,
    );
    const trigger = screen.getByRole("combobox", {
      name: "Existing appointment",
    });
    expect(trigger).toHaveTextContent("09:10");
    rerender(
      <TimePicker
        value="09:10"
        minuteStep={30}
        onValueChange={onValueChange}
        aria-label="Existing appointment"
      />,
    );
    expect(trigger).toHaveTextContent("09:10");
    await user.click(trigger);
    expect(screen.getByRole("option", { name: "09:10" })).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "09:30" }));
    expect(onValueChange).toHaveBeenCalledWith("09:30");
  });

  it("does not manufacture options for malformed legacy values", async () => {
    const user = userEvent.setup();
    render(
      <TimePicker
        value="25:99"
        minuteStep={30}
        aria-label="Malformed old value"
      />,
    );
    await user.click(
      screen.getByRole("combobox", { name: "Malformed old value" }),
    );
    expect(
      screen.queryByRole("option", { name: "25:99" }),
    ).not.toBeInTheDocument();
  });

  it("updates one range endpoint while preserving the other and names both fields", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TimeRangePicker
        value={["08:00", "17:00"]}
        onValueChange={onValueChange}
        placeholder={["Work starts", "Work ends"]}
        minuteStep={30}
      />,
    );
    const start = screen.getByRole("combobox", { name: "Work starts" });
    expect(
      screen.getByRole("combobox", { name: "Work ends" }),
    ).toHaveTextContent("17:00");
    await user.click(start);
    await user.click(screen.getByRole("option", { name: "09:00" }));
    expect(onValueChange).toHaveBeenCalledWith(["09:00", "17:00"]);
  });
});
