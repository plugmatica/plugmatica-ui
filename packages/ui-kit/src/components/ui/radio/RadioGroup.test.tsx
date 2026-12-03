import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from "./RadioGroup";

describe("RadioGroup and Radio (mounted React)", () => {
  it("preserves the uncontrolled selected radio, caller classes and native value", () => {
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(
      <RadioGroup
        name="channel"
        defaultValue="sms"
        className="consumer"
        aria-label="Channel"
      >
        <Radio ref={ref} value="email" label="Email" />
        <Radio value="sms" label="SMS" />
      </RadioGroup>,
    );
    expect(container.querySelector(".pm-radio-group")).toHaveClass("consumer");
    expect(screen.getByRole("radio", { name: "SMS" })).toHaveAttribute(
      "data-state",
      "checked",
    );
    expect(ref.current).toBe(screen.getByRole("radio", { name: "Email" }));
  });

  it("connects secondary help text and keeps additional caller descriptions", () => {
    render(
      <RadioGroup aria-label="Alerts" defaultValue="important">
        <Radio
          id="importance"
          value="important"
          label="Important"
          description="Critical notices"
          aria-describedby="external-hint"
        />
      </RadioGroup>,
    );
    const item = screen.getByRole("radio", { name: "Important" });
    expect(item).toHaveAttribute(
      "aria-describedby",
      "external-hint importance-description",
    );
    expect(document.getElementById("importance-description")).toHaveTextContent(
      "Critical notices",
    );
  });

  it("uses the visible first line as the field alignment anchor", () => {
    render(
      <RadioGroup aria-label="Channels">
        <Radio value="email" label="Email" description="Send email updates" />
        <Radio value="sms" aria-label="SMS" description="Send text updates" />
      </RadioGroup>,
    );
    expect(
      screen.getByRole("radio", { name: "Email" }).closest(".pm-radio-field"),
    ).toHaveAttribute("data-align", "label");
    expect(
      screen.getByRole("radio", { name: "SMS" }).closest(".pm-radio-field"),
    ).toHaveAttribute("data-align", "description");
  });

  it("keeps bare item accessible labels and custom ARIA without generating field chrome", () => {
    const { container } = render(
      <RadioGroup aria-label="Options">
        <Radio aria-label="First" value="a" aria-describedby="help" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "First" })).toHaveAttribute(
      "aria-describedby",
      "help",
    );
    expect(container.querySelector(".pm-radio-field")).toBeNull();
  });

  it("changes a controlled selection by clicking its label", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <RadioGroup
        aria-label="Frequency"
        value="daily"
        onValueChange={onValueChange}
      >
        <Radio value="daily" label="Daily" />
        <Radio value="weekly" label="Weekly" />
      </RadioGroup>,
    );
    await userEvent.setup().click(screen.getByText("Weekly"));
    expect(onValueChange).toHaveBeenCalledWith("weekly");
    rerender(
      <RadioGroup
        aria-label="Frequency"
        value="weekly"
        onValueChange={onValueChange}
      >
        <Radio value="daily" label="Daily" />
        <Radio value="weekly" label="Weekly" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "Weekly" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("prevents selection of individually disabled radios", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Choices"
        value="open"
        onValueChange={onValueChange}
      >
        <Radio value="open" label="Open" />
        <Radio
          value="locked"
          label="Locked"
          description="Unavailable"
          disabled
        />
      </RadioGroup>,
    );
    const locked = screen.getByRole("radio", { name: "Locked" });
    expect(locked).toBeDisabled();
    await userEvent.setup().click(screen.getByText("Locked"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps an entire disabled group inert", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Choices"
        value="a"
        disabled
        onValueChange={onValueChange}
      >
        <Radio value="a" label="A" />
        <Radio value="b" label="B" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "B" })).toBeDisabled();
    await userEvent.setup().click(screen.getByText("B"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("supports arrow navigation and roving keyboard selection", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Choices"
        defaultValue="a"
        onValueChange={onValueChange}
      >
        <Radio value="a" label="A" />
        <Radio value="b" label="B" />
        <Radio value="c" label="C" disabled />
      </RadioGroup>,
    );
    const first = screen.getByRole("radio", { name: "A" });
    act(() => first.focus());
    const user = userEvent.setup();
    // Keep the key held until Radix completes its queued roving-focus move.
    // A synthetic down+up in one tick can clear Radix's arrow-key flag first.
    await user.keyboard("{ArrowDown>}");
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("b"));
    await user.keyboard("{/ArrowDown}");
    expect(screen.getByRole("radio", { name: "B" })).toHaveAttribute(
      "data-state",
      "checked",
    );
  });

  it("renders numeric zero as a meaningful label and description", () => {
    render(
      <RadioGroup aria-label="Number">
        <Radio value="0" label={0} description={0} />
      </RadioGroup>,
    );
    const item = screen.getByRole("radio", { name: "0" });
    const descId = item.getAttribute("aria-describedby");
    expect(descId).toBeTruthy();
    expect(document.getElementById(descId!)).toHaveTextContent("0");
  });
});

describe("Radio narrow layouts", () => {
  it("keeps visible long descriptions and external help wired under RTL", () => {
    const hint = "additional-hint";
    const { container } = render(
      <div dir="rtl" style={{ maxWidth: 180 }}>
        <RadioGroup aria-label="Alerts" defaultValue="important">
          <Radio
            value="important"
            label="Security"
            description="Long descriptive account notification with very long identifiers"
            aria-describedby={hint}
          />
        </RadioGroup>
        <p id={hint}>Additional context</p>
      </div>,
    );
    const control = screen.getByRole("radio", { name: "Security" });
    const describedBy = control.getAttribute("aria-describedby") ?? "";
    expect(describedBy.split(" ")).toContain(hint);
    expect(describedBy.split(" ").length).toBe(2);
    expect(container.querySelector(".pm-radio-text")).toHaveTextContent(
      "Long descriptive account",
    );
  });
});

it("inherits and updates host direction and mirrors horizontal keyboard navigation", async () => {
  const user = userEvent.setup();
  const choices = (
    <>
      <Radio value="a" label="A" />
      <Radio value="b" label="B" />
      <Radio value="c" label="C" />
    </>
  );
  const { rerender } = render(
    <div dir="rtl">
      <RadioGroup orientation="horizontal" defaultValue="a">
        {choices}
      </RadioGroup>
    </div>,
  );
  expect(screen.getByRole("radiogroup")).toHaveAttribute("dir", "rtl");
  act(() => screen.getByRole("radio", { name: "A" }).focus());
  await user.keyboard("{ArrowLeft>}");
  await waitFor(() =>
    expect(screen.getByRole("radio", { name: "B" })).toHaveAttribute(
      "data-state",
      "checked",
    ),
  );
  await user.keyboard("{/ArrowLeft}");
  rerender(
    <div dir="ltr">
      <RadioGroup orientation="horizontal" defaultValue="a">
        {choices}
      </RadioGroup>
    </div>,
  );
  await waitFor(() =>
    expect(screen.getByRole("radiogroup")).toHaveAttribute("dir", "ltr"),
  );
  rerender(
    <div dir="ltr">
      <RadioGroup dir="rtl">{choices}</RadioGroup>
    </div>,
  );
  expect(screen.getByRole("radiogroup")).toHaveAttribute("dir", "rtl");
});
