import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { Progress } from "./Progress";

describe("Progress (Linear)", () => {
  it("renders with default props", () => {
    render(<Progress />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toBeInTheDocument();
    expect(progress).not.toHaveAttribute("aria-valuenow");
  });

  it("handles value prop correctly", () => {
    render(<Progress value={50} />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "50");
    expect(progress).toHaveAttribute("aria-valuemin", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
  });

  it("clamps value between 0 and max", () => {
    const { rerender } = render(<Progress value={-10} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "0",
    );

    rerender(<Progress value={150} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  });

  it("handles custom max value", () => {
    render(<Progress value={50} max={200} />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "50");
    expect(progress).toHaveAttribute("aria-valuemax", "200");
  });

  it("normalizes an invalid max without producing invalid progress geometry", () => {
    render(<Progress value={50} max={0} />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "50");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
  });

  it("uses the visible label as the progressbar accessible name", () => {
    render(<Progress value={25} label="Import customers" />);
    expect(
      screen.getByRole("progressbar", { name: "Import customers" }),
    ).toBeInTheDocument();
  });
});

describe("Progress (Circular)", () => {
  it("renders circular progress", () => {
    render(<Progress type="circular" />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toBeInTheDocument();
    expect(progress).toHaveClass("pm-progress-circular");
  });

  it("handles value prop correctly", () => {
    render(<Progress type="circular" value={75} />);
    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "75");
  });
});

describe("Progress accessibility and sizing (mounted; pending workspace test)", () => {
  it("renders a numeric zero label with an accessible name for both types", () => {
    const { rerender } = render(<Progress value={0} label={0} />);
    expect(screen.getByRole("progressbar", { name: "0" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
    rerender(<Progress type="circular" value={0} label={0} />);
    expect(screen.getByRole("progressbar", { name: "0" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  });

  it("respects caller-supplied names and custom maxima", () => {
    render(
      <Progress
        type="circular"
        value={4}
        max={12}
        label="4 / 12"
        aria-label="Contacts imported"
        size={72}
        thickness={4}
      />,
    );
    const bar = screen.getByRole("progressbar", { name: "Contacts imported" });
    expect(bar).toHaveAttribute("aria-valuenow", "4");
    expect(bar).toHaveAttribute("aria-valuemax", "12");
    expect(bar).toHaveStyle({
      "--pm-progress-size": "72px",
      "--pm-progress-stroke-width": "4px",
    });
  });

  it("leaves circular indeterminate stroke state to CSS instead of a full inline ring", () => {
    const { container } = render(
      <Progress type="circular" aria-label="Preparing files" />,
    );
    expect(
      screen.getByRole("progressbar", { name: "Preparing files" }),
    ).not.toHaveAttribute("aria-valuenow");
    expect(
      container.querySelector(".pm-progress-indicator-circle"),
    ).not.toHaveAttribute("stroke-dasharray");
    expect(
      container.querySelector(".pm-progress-indicator-circle"),
    ).not.toHaveStyle({ strokeDasharray: "100" });
  });
});

it("places a linear value beside its track without altering the accessible range", () => {
  const { rerender } = render(
    <Progress
      value={8}
      max={10}
      label="Import contacts"
      showValue
      valuePosition="end"
    />,
  );
  const bar = screen.getByRole("progressbar", { name: "Import contacts" });
  expect(bar).toHaveAttribute("aria-valuenow", "8");
  expect(bar.querySelector(".pm-progress-value-row")).toContainElement(
    screen.getByText("80%"),
  );
  expect(bar.querySelector(".pm-progress-header")).not.toContainElement(
    screen.getByText("80%"),
  );
  rerender(<Progress valuePosition="end" showValue aria-label="Waiting" />);
  expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  expect(screen.queryByText("80%")).not.toBeInTheDocument();
  rerender(
    <Progress
      type="circular"
      value={80}
      valuePosition="end"
      showValue
      aria-label="Circular"
    />,
  );
  expect(
    screen.getByRole("progressbar").querySelector(".pm-progress-value-overlay"),
  ).toHaveTextContent("80%");
  expect(screen.getByRole("progressbar")).not.toHaveAttribute("valuePosition");
});
