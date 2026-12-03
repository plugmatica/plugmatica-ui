import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LinearDemo from "./demo/linear";
import CircularDemo from "./demo/circular";
import IndeterminateDemo from "./demo/indeterminate";
import LabelsDemo from "./demo/labels";

describe("Progress documentation demos", () => {
  it("linear moves through five locally owned batches, disables completion and resets", () => {
    render(<LinearDemo />);
    const region = screen.getByRole("region", { name: "Batch import preview" });
    const bar = within(region).getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "2");
    for (let i = 0; i < 3; i++)
      fireEvent.click(
        within(region).getByRole("button", { name: "Complete next batch" }),
      );
    expect(bar).toHaveAttribute("aria-valuenow", "5");
    expect(
      within(region).getByRole("button", { name: "Complete next batch" }),
    ).toBeDisabled();
    expect(within(region).getByRole("status")).toHaveTextContent(
      "completed locally",
    );
    fireEvent.click(
      within(region).getByRole("button", { name: "Reset example" }),
    );
    expect(bar).toHaveAttribute("aria-valuenow", "0");
  });

  it("circular changes explicit size and stroke without changing semantic colours", () => {
    render(<CircularDemo />);
    const region = screen.getByRole("region", {
      name: "Circular progress appearance",
    });
    const ring = within(region).getByRole("progressbar", {
      name: "Release readiness preview",
    });
    expect(ring).toHaveStyle({
      "--pm-progress-size": "56px",
      "--pm-progress-stroke-width": "2px",
    });
    fireEvent.click(
      within(region).getByRole("button", { name: "Toggle diameter" }),
    );
    fireEvent.click(
      within(region).getByRole("button", { name: "Toggle stroke" }),
    );
    expect(ring).toHaveStyle({
      "--pm-progress-size": "80px",
      "--pm-progress-stroke-width": "6px",
    });
    expect(within(region).getAllByRole("progressbar")).toHaveLength(5);
  });

  it("indeterminate transitions into numeric and completed states, then resets", () => {
    render(<IndeterminateDemo />);
    const region = screen.getByRole("region", {
      name: "Unknown and known progress states",
    });
    const bars = within(region).getAllByRole("progressbar");
    bars.forEach((bar) => expect(bar).not.toHaveAttribute("aria-valuenow"));
    fireEvent.click(
      within(region).getByRole("button", { name: "Advance sample state" }),
    );
    bars.forEach((bar) => expect(bar).toHaveAttribute("aria-valuenow", "50"));
    fireEvent.click(
      within(region).getByRole("button", { name: "Advance sample state" }),
    );
    bars.forEach((bar) => expect(bar).toHaveAttribute("aria-valuenow", "100"));
    fireEvent.click(
      within(region).getByRole("button", { name: "Restart sample" }),
    );
    bars.forEach((bar) => expect(bar).not.toHaveAttribute("aria-valuenow"));
  });

  it("labels keep custom max and independent accessible circular name", () => {
    render(<LabelsDemo />);
    const region = screen.getByRole("region", {
      name: "Progress naming and custom maximum",
    });
    const linear = within(region).getByRole("progressbar", {
      name: "Import contacts",
    });
    const circle = within(region).getByRole("progressbar", {
      name: "Contacts imported",
    });
    expect(linear).toHaveAttribute("aria-valuemax", "12");
    expect(circle).toHaveAttribute("aria-valuenow", "3");
    fireEvent.click(
      within(region).getByRole("button", { name: "Add 3 contacts" }),
    );
    expect(circle).toHaveAttribute("aria-valuenow", "6");
    expect(within(region).getByText("6 / 12")).toBeInTheDocument();
    fireEvent.click(within(region).getByRole("button", { name: "Start over" }));
    expect(circle).toHaveAttribute("aria-valuenow", "0");
  });
});
