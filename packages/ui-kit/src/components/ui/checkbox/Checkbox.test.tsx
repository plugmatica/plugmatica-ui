import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("connects field label and description ids to the checkbox", () => {
    render(
      <Checkbox
        label="Enable notifications"
        description="Send operational updates by email."
      />,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Enable notifications",
    });
    const labelId = checkbox.getAttribute("aria-labelledby");
    const descriptionId = checkbox.getAttribute("aria-describedby");

    expect(labelId).toBeTruthy();
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(labelId!)).toHaveTextContent(
      "Enable notifications",
    );
    expect(document.getElementById(descriptionId!)).toHaveTextContent(
      "Send operational updates by email.",
    );
  });
  it("anchors field geometry to the label or standalone description", () => {
    const { rerender } = render(
      <Checkbox label="Channels" description="Select all available channels" />,
    );
    expect(
      screen
        .getByRole("checkbox", { name: "Channels" })
        .closest(".pm-checkbox-field"),
    ).toHaveAttribute("data-align", "label");
    rerender(
      <Checkbox
        aria-label="Channels"
        description="Select all available channels"
      />,
    );
    expect(
      screen
        .getByRole("checkbox", { name: "Channels" })
        .closest(".pm-checkbox-field"),
    ).toHaveAttribute("data-align", "description");
  });
});

// These mounted-component contracts require the UI Kit Vitest workspace;
// unlike the offline CSS probes, they exercise Radix and actual React events.

describe("Checkbox interaction and accessibility contracts (mounted React)", () => {
  it("updates an uncontrolled checkbox from its accessible field label", async () => {
    const user = userEvent.setup();
    render(
      <Checkbox
        defaultChecked={false}
        label="Receive alerts"
        description="By email"
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Receive alerts" });
    expect(checkbox).toHaveAttribute("data-state", "unchecked");
    await user.click(screen.getByText("Receive alerts"));
    expect(checkbox).toHaveAttribute("data-state", "checked");
    expect(checkbox).toHaveAttribute("aria-checked", "true");
  });

  it("reports mixed state and transitions to checked on activation", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="Select all"
        checked="indeterminate"
        onCheckedChange={onCheckedChange}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Select all" });
    expect(checkbox).toHaveAttribute("data-state", "indeterminate");
    expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    await user.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("supports keyboard toggling of a controlled primitive checkbox", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Checkbox
        aria-label="Select row"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Select row" });
    checkbox.focus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    rerender(
      <Checkbox
        aria-label="Select row"
        checked
        onCheckedChange={onCheckedChange}
      />,
    );
    expect(checkbox).toHaveAttribute("data-state", "checked");
  });

  it("blocks disabled input and preserves its ARIA checked state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="Locked preference"
        disabled
        checked
        onCheckedChange={onCheckedChange}
      />,
    );
    const checkbox = screen.getByRole("checkbox", {
      name: "Locked preference",
    });
    expect(checkbox).toBeDisabled();
    expect(checkbox).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByText("Locked preference"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("renders a custom indicator only for the selected state", () => {
    const { rerender } = render(
      <Checkbox
        label="Dot"
        checked
        indicator={<span data-testid="dot-indicator" />}
      />,
    );
    expect(screen.getByTestId("dot-indicator")).toBeInTheDocument();
    rerender(
      <Checkbox
        label="Dot"
        checked={false}
        indicator={<span data-testid="dot-indicator" />}
      />,
    );
    expect(screen.queryByTestId("dot-indicator")).not.toBeInTheDocument();
  });
});

describe("Checkbox composed ARIA descriptions (requires mounted React)", () => {
  it("retains both its own text and externally supplied ARIA references", () => {
    render(
      <>
        <span id="external-hint">External policy note</span>
        <Checkbox
          label="Terms"
          description="Read the terms"
          aria-describedby="external-hint"
        />
      </>,
    );
    const control = screen.getByRole("checkbox", { name: "Terms" });
    const ids = control.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toHaveLength(2);
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      "Read the terms",
      "External policy note",
    ]);
  });
  it("treats numeric zero as rendered label content, not a missing label", () => {
    render(<Checkbox label={0} description={0} />);
    const control = screen.getByRole("checkbox", { name: "0" });
    expect(control).toHaveAttribute("aria-describedby");
  });
});
