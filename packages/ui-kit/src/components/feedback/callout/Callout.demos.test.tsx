import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Sizes from "./demo/sizes";
import Alignment from "./demo/alignment";
import Action from "./demo/with-action";
import Responsive from "./demo/responsive";

describe("Callout documentation demos", () => {
  it("shows all five visual intents with static, non-announcing contextual messages", () => {
    const { container } = render(<Basic />);
    expect(container.querySelectorAll('[data-slot="callout"]')).toHaveLength(5);
    expect(screen.getByText("Workspace note")).toBeInTheDocument();
    expect(screen.getByText("Sample checks complete")).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="callout"][role="alert"]'),
    ).not.toBeInTheDocument();
  });

  it("compares both published sizes using native component props", () => {
    const { container } = render(<Sizes />);
    expect(
      container.querySelectorAll('[data-size="sm"][data-slot="callout"]'),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('[data-size="md"][data-slot="callout"]'),
    ).toHaveLength(1);
  });

  it("alignment example covers plain messages, explicit icon sizes and a titled message", () => {
    const { container } = render(<Alignment />);
    const callouts = container.querySelectorAll('[data-slot="callout"]');
    expect(callouts).toHaveLength(3);
    expect(
      callouts[0].querySelector('[data-slot="callout-icon"] svg'),
    ).toHaveAttribute("width", "16");
    expect(
      callouts[0].querySelector('[data-slot="callout-title"]'),
    ).not.toBeInTheDocument();
    expect(
      callouts[1].querySelector('[data-slot="callout-icon"] svg'),
    ).toHaveAttribute("width", "24");
    expect(
      callouts[1].querySelector('[data-slot="callout-actions"]'),
    ).not.toBeInTheDocument();
    expect(
      callouts[2].querySelector('[data-slot="callout-title"]'),
    ).toHaveTextContent("Example details");
    fireEvent.click(screen.getByRole("button", { name: "Check example" }));
    expect(screen.getByText("Local example checked.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset check" }));
    expect(
      screen.getByText("Local example ready for review."),
    ).toBeInTheDocument();
  });

  it("action example applies and resets a local update with visible status", () => {
    render(<Action />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sample version: available.",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Apply sample update" }),
    );
    expect(screen.getByText("Sample update applied")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sample version: updated.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset example" }));
    expect(screen.getByText("Sample update available")).toBeInTheDocument();
  });

  it("action example opens and hides linked release notes", () => {
    render(<Action />);
    const show = screen.getByRole("button", { name: "Show release notes" });
    expect(show).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(show);
    expect(screen.getByText(/Local release notes/)).toBeVisible();
    const hide = screen.getByRole("button", { name: "Hide release notes" });
    expect(hide).toHaveAttribute("aria-expanded", "true");
    expect(hide).toHaveAttribute("aria-controls");
    fireEvent.click(hide);
    expect(screen.queryByText(/Local release notes/)).not.toBeVisible();
  });

  it("responsive example changes parent width independent of viewport and reveals local details", () => {
    const { container } = render(<Responsive />);
    const slider = screen.getByRole("slider", {
      name: "Callout container width",
    });
    fireEvent.keyDown(slider, { key: "End" });
    for (let step = 0; step < 6; step++)
      fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuenow", "600");
    expect(screen.getByText("600 px")).toBeInTheDocument();
    const callout = container.querySelector('[data-slot="callout"]')!;
    expect(callout.parentElement).toHaveStyle({ width: "600px" });
    const show = screen.getByRole("button", {
      name: "Inspect sample credentials",
    });
    fireEvent.click(show);
    expect(screen.getByText(/no credentials configured/)).toHaveAttribute(
      "role",
      "status",
    );
    expect(
      screen.getByRole("button", { name: "Hide sample details" }),
    ).toHaveAttribute("aria-expanded", "true");
  });
});
