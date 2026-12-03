import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch (mounted Radix component)", () => {
  it("renders a bare named control and forwards native props and ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(
      <Switch
        ref={ref}
        aria-label="Sync locally"
        className="consumer"
        id="bare-control"
        name="sync"
        value="yes"
        defaultChecked
      />,
    );
    const control = screen.getByRole("switch", { name: "Sync locally" });
    expect(control).toHaveAttribute("id", "bare-control");
    expect(control).toHaveClass("pm-switch", "consumer");
    expect(control).toHaveAttribute("data-state", "checked");
    expect(ref.current).toBe(control);
    expect(container.querySelector(".pm-switch-field")).toBeNull();
  });

  it("keeps visible name separate from the description and merges caller help", () => {
    render(
      <Switch
        id="weekly"
        label="Weekly digest"
        description="Only relevant updates"
        aria-describedby="extra-help"
      />,
    );
    const control = screen.getByRole("switch", { name: "Weekly digest" });
    expect(control).toHaveAttribute("aria-labelledby", "weekly-label");
    expect(control.closest(".pm-switch-field")).toHaveAttribute(
      "data-align",
      "label",
    );
    expect(control).toHaveAttribute(
      "aria-describedby",
      "extra-help weekly-description",
    );
    expect(document.getElementById("weekly-description")).toHaveTextContent(
      "Only relevant updates",
    );
  });

  it("respects explicit accessible names even with a visible label", () => {
    render(
      <Switch
        label="Display heading"
        description="Visible help"
        aria-label="Override name"
      />,
    );
    const control = screen.getByRole("switch", { name: "Override name" });
    expect(control).not.toHaveAttribute("aria-labelledby");
    expect(control).toHaveAttribute("aria-describedby");
  });

  it("preserves caller aria-labelledby and still attaches descriptive help", () => {
    render(
      <div>
        <span id="external-label">External naming</span>
        <Switch
          aria-labelledby="external-label"
          label="Display label"
          description="Help text"
        />
      </div>,
    );
    const control = screen.getByRole("switch", { name: "External naming" });
    expect(control).toHaveAttribute("aria-labelledby", "external-label");
    expect(control.getAttribute("aria-describedby")).toBeTruthy();
  });

  it("renders numeric zero as meaningful label and description", () => {
    render(<Switch id="zero-switch" label={0} description={0} />);
    const control = screen.getByRole("switch", { name: "0" });
    expect(control).toHaveAttribute(
      "aria-describedby",
      "zero-switch-description",
    );
    expect(
      document.getElementById("zero-switch-description"),
    ).toHaveTextContent("0");
  });

  it("uses caller naming in description-only field mode", () => {
    render(<Switch aria-label="Background sync" description="Runs locally" />);
    const control = screen.getByRole("switch", { name: "Background sync" });
    expect(control.closest(".pm-switch-field")).toHaveAttribute(
      "data-align",
      "description",
    );
    const descriptionId = control.getAttribute("aria-describedby");
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId!)).toHaveTextContent(
      "Runs locally",
    );
  });

  it("toggles checked owner state with a pointer action on field text", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    function Settings() {
      const [checked, setChecked] = React.useState(false);
      return (
        <Switch
          label="Activity summaries"
          checked={checked}
          onCheckedChange={(value) => {
            setChecked(value);
            onCheckedChange(value);
          }}
        />
      );
    }
    render(<Settings />);
    await user.click(screen.getByText("Activity summaries"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole("switch", { name: "Activity summaries" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("responds to Space and keeps disabled switches inert", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <>
        <Switch
          label="Editable"
          defaultChecked={false}
          onCheckedChange={onCheckedChange}
        />
        <Switch label="Locked" disabled defaultChecked />
      </>,
    );
    screen.getByRole("switch", { name: "Editable" }).focus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    const locked = screen.getByRole("switch", { name: "Locked" });
    expect(locked).toBeDisabled();
    await user.click(screen.getByText("Locked"));
    expect(locked).toHaveAttribute("data-state", "checked");
  });
});
