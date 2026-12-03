import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AlignmentDemo from "./demo/alignment";
import DangerDemo from "./demo/danger";
import DismissibleDemo from "./demo/dismissible";
import NeutralDemo from "./demo/neutral";
import ResponsiveDemo from "./demo/responsive";
import SuccessDemo from "./demo/success";
import ActionDemo from "./demo/with-action";

describe("Banner documentation demos", () => {
  it("neutral example is a static notice without an alert role", () => {
    const { container } = render(<NeutralDemo />);
    expect(screen.getByText("Workspace notice")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="banner"]')).not.toHaveAttribute(
      "role",
      "alert",
    );
  });

  it("alignment example covers message-only, titled and icon-free banners with working controls", () => {
    const { container } = render(<AlignmentDemo />);
    const banners = container.querySelectorAll('[data-slot="banner"]');
    expect(banners).toHaveLength(3);
    expect(
      banners[0].querySelector('[data-slot="banner-icon"] svg'),
    ).toBeInTheDocument();
    expect(
      banners[0].querySelector('[data-slot="banner-title"]'),
    ).not.toBeInTheDocument();
    expect(
      banners[1].querySelector('[data-slot="banner-title"]'),
    ).toHaveTextContent("Example details");
    expect(
      banners[2].querySelector('[data-slot="banner-icon"]'),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Check example" }));
    expect(screen.getByText("Local example checked.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset check" }));
    expect(
      screen.getByText("Local example ready for review."),
    ).toBeInTheDocument();
    fireEvent.click(
      banners[1].querySelector<HTMLButtonElement>(
        '[data-slot="banner-close"]',
      )!,
    );
    expect(screen.queryByText("Example details")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Restore example" }));
    expect(screen.getByText("Example details")).toBeInTheDocument();
  });

  it("danger example expands details and recovers through a local retry", () => {
    render(<DangerDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText(/Simulated timeout/)).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Hide details" }),
    ).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Retry (demo)" }));
    expect(screen.getByText("Connection restored (demo)")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Simulate failure again" }),
    );
    expect(screen.getByText("Sync failed")).toBeInTheDocument();
  });

  it("dismissible example lets its consumer remove and restore the notice", () => {
    const { container } = render(<DismissibleDemo />);
    const close = container.querySelector<HTMLButtonElement>(
      '[data-slot="banner-close"]',
    );
    expect(close).toBeInTheDocument();
    fireEvent.click(close!);
    expect(
      screen.getByText("Banner dismissed in this example."),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="banner"]'),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show banner again" }));
    expect(screen.getByText("Partial outage (demo)")).toBeInTheDocument();
  });

  it("success appears only after the local save action", () => {
    render(<SuccessDemo />);
    expect(
      screen.queryByText("Draft saved in this example"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save draft locally" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Draft saved in this example",
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit draft again" }));
    expect(screen.getByText("Draft has unsaved changes.")).toBeInTheDocument();
  });

  it("in-banner action updates reversible demo state", () => {
    render(<ActionDemo />);
    fireEvent.click(
      screen.getByRole("button", { name: "Apply sample update" }),
    );
    expect(screen.getByText("Update applied in the demo")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sample version: updated",
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset example" }));
    expect(screen.getByText("New version available")).toBeInTheDocument();
  });

  it("resize, review and dismiss actions work independently of the viewport", () => {
    const { container } = render(<ResponsiveDemo />);
    const range = screen.getByRole("slider", {
      name: "Banner container width",
    });
    fireEvent.keyDown(range, { key: "End" });
    for (let step = 0; step < 6; step++)
      fireEvent.keyDown(range, { key: "ArrowLeft" });
    expect(range).toHaveAttribute("aria-valuenow", "600");
    expect(screen.getByText("600 px")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Review configuration" }),
    );
    expect(screen.getByText(/Sample endpoint:/)).toHaveAttribute(
      "role",
      "status",
    );
    fireEvent.click(
      container.querySelector<HTMLButtonElement>('[data-slot="banner-close"]')!,
    );
    expect(
      container.querySelector('[data-slot="banner"]'),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show banner again" }));
    expect(
      screen.getByText("Connection configuration changed"),
    ).toBeInTheDocument();
  });
});
