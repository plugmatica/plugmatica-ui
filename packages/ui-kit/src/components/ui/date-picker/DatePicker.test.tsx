import { Button, Cascader } from "../../../index";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker, DateTimePicker, RangePicker } from "./DatePicker";

describe("DatePicker components", () => {
  it("DatePicker reflects controlled value changes", () => {
    const first = new Date(2026, 7, 31);
    const second = new Date(2026, 8, 1);
    const { rerender } = render(<DatePicker value={first} />);

    expect(screen.getByRole("button")).toHaveTextContent(/31 August 2026/i);
    rerender(<DatePicker value={second} />);
    expect(screen.getByRole("button")).toHaveTextContent(/1 September 2026/i);
  });

  it("DatePicker emits selections through onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        value={new Date(2026, 7, 31)}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /31 August 2026/i }));
    await user.click(
      screen.getByRole("button", { name: /Monday, 31 August 2026/i }),
    );

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toBeInstanceOf(Date);
  });

  it("uses a roving ARIA grid with arrow-key date navigation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        value={new Date(2026, 7, 31)}
        onValueChange={onValueChange}
        firstDayOfWeek={1}
      />,
    );

    await user.click(screen.getByRole("button", { name: /31 August 2026/i }));
    expect(
      screen.getByRole("dialog", { name: "Choose date" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")[0]).toHaveAccessibleName(
      "Monday",
    );

    const selected = screen.getByRole("button", {
      name: /Monday, 31 August 2026/i,
    });
    expect(selected).toHaveAttribute("tabindex", "0");
    selected.focus();
    await user.keyboard("{ArrowRight}{Enter}");

    const next = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(8);
    expect(next.getDate()).toBe(1);
  });

  it("forwards native trigger accessibility attributes", () => {
    render(
      <DatePicker
        aria-label="Invoice date"
        aria-describedby="invoice-date-help"
      />,
    );
    expect(
      screen.getByRole("button", { name: "Invoice date" }),
    ).toHaveAttribute("aria-describedby", "invoice-date-help");
  });

  it("RangePicker keeps its two panels on adjacent months", async () => {
    const user = userEvent.setup();
    render(
      <RangePicker
        value={[new Date(2026, 8, 8), new Date(2026, 8, 22)]}
        aria-label="Date range"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Date range" }));

    expect(
      screen.getByRole("grid", { name: "September 2026" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("grid", { name: "October 2026" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("button", { name: /8 September 2026/i })
        .some((button) => button.getAttribute("aria-pressed") === "true"),
    ).toBe(true);
    expect(
      screen
        .getAllByRole("button", { name: /22 September 2026/i })
        .some((button) => button.getAttribute("aria-pressed") === "true"),
    ).toBe(true);

    const inRange = screen
      .getByRole("button", { name: /Tuesday, 15 September 2026/i })
      .closest(".pm-date-calendar-cell");
    expect(inRange).toHaveAttribute("data-in-range", "true");
    expect(inRange).not.toHaveAttribute("data-range-start");
    expect(inRange).not.toHaveAttribute("data-range-end");
  });

  it("RangePicker completes an ascending selection in chronological order", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RangePicker
        defaultValue={[new Date(2026, 8, 1), new Date(2026, 8, 30)]}
        onValueChange={onValueChange}
        aria-label="Date range"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Date range" }));
    await user.click(
      screen.getByRole("button", { name: "Friday, 4 September 2026" }),
    );

    expect(onValueChange).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Friday, 4 September 2026" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("button", { name: "Friday, 11 September 2026" }),
    );

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const [start, end] = onValueChange.mock.calls[0][0] as [Date, Date];
    expect(start.getDate()).toBe(4);
    expect(end.getDate()).toBe(11);
  });

  it("RangePicker completes a descending selection in chronological order", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RangePicker
        defaultValue={[new Date(2026, 8, 1), new Date(2026, 8, 30)]}
        onValueChange={onValueChange}
        aria-label="Date range"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Date range" }));
    await user.click(
      screen.getByRole("button", { name: "Friday, 11 September 2026" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Friday, 4 September 2026" }),
    );

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const [start, end] = onValueChange.mock.calls[0][0] as [Date, Date];
    expect(start.getDate()).toBe(4);
    expect(end.getDate()).toBe(11);
  });

  it("RangePicker starts a fresh selection when replacing a completed range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RangePicker
        defaultValue={[new Date(2026, 8, 1), new Date(2026, 8, 30)]}
        onValueChange={onValueChange}
        aria-label="Date range"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Date range" }));
    await user.click(
      screen.getByRole("button", { name: "Thursday, 10 September 2026" }),
    );

    expect(onValueChange).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Thursday, 10 September 2026" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Tuesday, 1 September 2026" }),
    ).toHaveAttribute("aria-pressed", "false");

    await user.click(
      screen.getByRole("button", { name: "Thursday, 17 September 2026" }),
    );

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const [start, end] = onValueChange.mock.calls[0][0] as [Date, Date];
    expect(start.getDate()).toBe(10);
    expect(end.getDate()).toBe(17);
  });

  it("RangePicker and DateTimePicker use the same disabled boundary", async () => {
    const user = userEvent.setup();
    render(
      <>
        <RangePicker disabled placeholder={["Start", "End"]} />
        <DateTimePicker disabled placeholder="Date and time" />
      </>,
    );

    const range = screen.getByRole("button", { name: /Start – End/i });
    const dateTime = screen.getByRole("button", { name: /Date and time/i });
    expect(range).toBeDisabled();
    expect(dateTime).toBeDisabled();

    await user.click(dateTime);
    expect(screen.queryByLabelText("Previous month")).not.toBeInTheDocument();
  });
});

it("offers an optional controlled clear action without changing onValueChange's Date contract", async () => {
  const onClear = vi.fn();
  const onValueChange = vi.fn();
  const { rerender } = render(
    <DatePicker
      value={new Date(2026, 9, 30)}
      onClear={onClear}
      onValueChange={onValueChange}
      clearLabel="Clear delivery date"
    />,
  );
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Clear delivery date" }));
  expect(onClear).toHaveBeenCalledTimes(1);
  expect(onValueChange).not.toHaveBeenCalled();
  rerender(
    <DatePicker
      value={undefined}
      onClear={onClear}
      clearLabel="Clear delivery date"
    />,
  );
  expect(
    screen.getByRole("button", { name: "Clear delivery date" }),
  ).toBeDisabled();
  rerender(
    <DatePicker
      value={new Date(2026, 9, 30)}
      onClear={onClear}
      disabled
      clearLabel="Clear delivery date"
    />,
  );
  expect(
    screen.getByRole("button", { name: "Clear delivery date" }),
  ).toBeDisabled();
});
describe("component interaction regressions", () => {
  it("clears controlled optional input values back to their placeholders", async () => {
    function Harness() {
      const [value, setValue] = React.useState<Date>();
      return (
        <>
          <DatePicker value={value} onValueChange={setValue} />
          <Button onClick={() => setValue(undefined)}>Clear date</Button>
          <Cascader value={undefined} options={[]} />
        </>
      );
    }
    const { container } = render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    await userEvent.click(
      document.querySelector(
        '.pm-date-calendar-day:not([data-outside="true"])',
      )!,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(
      screen.getByRole("button", { name: "Pick a date" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".pm-calendar")).toBeNull();
  });
});

describe("DatePicker portal direction and forwarded ref", () => {
  it("follows the trigger's RTL direction for horizontal keyboard navigation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <div dir="rtl">
        <DatePicker
          value={new Date(2026, 8, 9)}
          onValueChange={onValueChange}
          aria-label="RTL delivery date"
        />
      </div>,
    );
    await user.click(screen.getByRole("button", { name: "RTL delivery date" }));
    const dialog = screen.getByRole("dialog", { name: "Choose date" });
    expect(dialog).toHaveAttribute("dir", "rtl");
    const selected = screen.getByRole("button", {
      name: /Wednesday, 9 September 2026/i,
    });
    selected.focus();
    await user.keyboard("{ArrowLeft}{Enter}");
    const next = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(next.getDate()).toBe(10);
    expect(next.getMonth()).toBe(8);
  });

  it("preserves the native forwarded trigger ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<DatePicker ref={ref} aria-label="Ref date" />);
    expect(ref.current).toBe(screen.getByRole("button", { name: "Ref date" }));
  });

  it("propagates RTL into both RangePicker and DateTimePicker portals", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <RangePicker aria-label="RTL range" />
        <DateTimePicker aria-label="RTL date-time" />
      </div>,
    );
    await user.click(screen.getByRole("button", { name: "RTL range" }));
    expect(
      screen.getByRole("dialog", { name: "Choose date range" }),
    ).toHaveAttribute("dir", "rtl");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "RTL date-time" }));
    expect(
      screen.getByRole("dialog", { name: "Choose date and time" }),
    ).toHaveAttribute("dir", "rtl");
  });
});

// DateTimePicker shares time selection behaviour with TimePicker.
describe("DatePicker date-time restoration contracts", () => {
  it("chooses local midnight for a new date-time rather than an arbitrary current minute", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateTimePicker
        onValueChange={onValueChange}
        aria-label="New appointment"
      />,
    );
    await user.click(screen.getByRole("button", { name: "New appointment" }));
    const firstDay = document.querySelector<HTMLButtonElement>(
      '.pm-date-calendar-day:not([data-outside="true"])',
    );
    expect(firstDay).not.toBeNull();
    await user.click(firstDay!);
    const selected = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(selected).toBeInstanceOf(Date);
    expect(selected.getHours()).toBe(0);
    expect(selected.getMinutes()).toBe(0);
    expect(selected.getSeconds()).toBe(0);
    expect(selected.getMilliseconds()).toBe(0);
  });

  it("keeps existing hours/minutes when changing dates and removes hidden seconds", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateTimePicker
        value={new Date(2026, 8, 9, 9, 15, 37, 500)}
        onValueChange={onValueChange}
        aria-label="Existing appointment"
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Existing appointment" }),
    );
    await user.click(
      screen.getByRole("button", { name: /Thursday, 10 September 2026/i }),
    );
    const selected = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect([
      selected.getFullYear(),
      selected.getMonth(),
      selected.getDate(),
    ]).toEqual([2026, 8, 10]);
    expect([
      selected.getHours(),
      selected.getMinutes(),
      selected.getSeconds(),
      selected.getMilliseconds(),
    ]).toEqual([9, 15, 0, 0]);
  });

  it("rejects an invalid minute step before a date-time popover opens", () => {
    expect(() => render(<DateTimePicker minuteStep={7} />)).toThrow(RangeError);
  });
});
