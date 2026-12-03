import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BasicDemo from "./demo/basic";
import InteractiveDemo from "./demo/interactive";
import OrientationDemo from "./demo/orientation";
import ResponsiveDemo from "./demo/responsive";
import StatusDemo from "./demo/status";

describe("Stepper documentation demos", () => {
  it("moves sequentially and updates its actual example content", () => {
    render(<BasicDemo />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /Confirm.*Review before submitting/ }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(
      screen.getByRole("button", {
        name: /Delivery.*Select a delivery address/,
      }),
    ).toHaveAttribute("aria-current", "step");
    expect(
      screen.getByText(/This is a local demo step, not a saved order/),
    ).toBeInTheDocument();
  });

  it("enables only the approved non-linear destination and revokes it if unapproved", () => {
    render(<InteractiveDemo />);
    const publish = screen.getByRole("button", { name: /Publish/ });
    expect(publish).toBeDisabled();
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Approve publication/ }),
    );
    expect(publish).toBeEnabled();
    fireEvent.click(publish);
    expect(publish).toHaveAttribute("aria-current", "step");
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Approve publication/ }),
    );
    expect(publish).toBeDisabled();
    expect(screen.getByRole("button", { name: /Review/ })).toHaveAttribute(
      "aria-current",
      "step",
    );
  });

  it("keeps the read-only variants free of fake interactive buttons", () => {
    const { container } = render(<OrientationDemo />);
    expect(
      container.querySelectorAll(".pm-stepper[data-direction]"),
    ).toHaveLength(2);
    expect(container.querySelectorAll(".pm-stepper button")).toHaveLength(0);
    expect(container.querySelector('[data-size="sm"]')).toBeInTheDocument();
    expect(container.querySelector('[data-size="lg"]')).toBeInTheDocument();
  });

  it("switches the public Stack width", () => {
    const { container } = render(<ResponsiveDemo />);
    expect(container.querySelector(".pm-stepper")?.parentElement).toHaveStyle({
      width: "384px",
    });
    fireEvent.click(screen.getByRole("button", { name: "Available width" }));
    expect(container.querySelector(".pm-stepper")?.parentElement).toHaveStyle({
      width: "100%",
    });
    expect(screen.getByText(/wider than 40rem/)).toBeInTheDocument();
  });

  it("toggles number visibility without hiding explicit status glyphs", () => {
    const { container } = render(<StatusDemo />);
    const numbers = container.querySelectorAll(".pm-stepper-number");
    expect(numbers).toHaveLength(2);
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Show step numbers/ }),
    );
    expect(container.querySelectorAll(".pm-stepper-number")).toHaveLength(0);
    expect(container.querySelectorAll(".pm-stepper-icon")).toHaveLength(2);
  });
});
