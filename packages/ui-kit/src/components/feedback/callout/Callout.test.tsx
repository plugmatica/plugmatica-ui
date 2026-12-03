import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Callout } from "./Callout";

describe("Callout", () => {
  it("forwards ref, native attributes, class and style without adding an announcement role", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <Callout
        ref={ref}
        id="notice"
        className="consumer"
        style={{ opacity: 0.9 }}
        title="Note"
        description="Details"
        data-custom="yes"
      >
        Additional content
      </Callout>,
    );
    const root = container.querySelector('[data-slot="callout"]');
    expect(root).toHaveAttribute("data-variant", "neutral");
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).toHaveAttribute("data-custom", "yes");
    expect(root).toHaveClass("consumer");
    expect(root).toHaveStyle({ opacity: 0.9 });
    expect(root).not.toHaveAttribute("role");
    expect(ref.current).toBe(root);
    expect(screen.getByText("Note")).toBeInTheDocument();
    expect(screen.getByText("Details")).toBeInTheDocument();
    expect(screen.getByText("Additional content")).toBeInTheDocument();
  });

  it("renders every variant and both size presets as public data attributes", () => {
    const { container, rerender } = render(<Callout title="Example" />);
    for (const variant of [
      "neutral",
      "info",
      "success",
      "warning",
      "danger",
    ] as const) {
      for (const size of ["sm", "md"] as const) {
        rerender(<Callout variant={variant} size={size} title="Example" />);
        expect(
          container.querySelector('[data-slot="callout"]'),
        ).toHaveAttribute("data-variant", variant);
        expect(
          container.querySelector('[data-slot="callout"]'),
        ).toHaveAttribute("data-size", size);
      }
    }
  });

  it("keeps the icon decorative, while rendering numeric zero in optional slots", () => {
    const { container } = render(
      <Callout icon={0} title={0} description={0} actions={0} />,
    );
    expect(
      container.querySelector('[data-slot="callout-icon"]'),
    ).toHaveAttribute("aria-hidden", "true");
    for (const slot of ["icon", "title", "description", "actions"]) {
      expect(
        container.querySelector(`[data-slot="callout-${slot}"]`),
      ).toHaveTextContent("0");
    }
  });

  it("suppresses empty optional slots without dropping child content", () => {
    const { container } = render(
      <Callout icon={null} title={false} description="" actions={null}>
        Body
      </Callout>,
    );
    for (const slot of ["icon", "title", "description", "actions"]) {
      expect(
        container.querySelector(`[data-slot="callout-${slot}"]`),
      ).not.toBeInTheDocument();
    }
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("accepts explicit dynamic-status semantics while keeping static danger non-announcing", () => {
    const { container, rerender } = render(
      <Callout variant="danger" title="Issue" />,
    );
    expect(
      container.querySelector('[data-slot="callout"]'),
    ).not.toHaveAttribute("role", "alert");
    rerender(
      <Callout
        variant="success"
        role="status"
        aria-live="polite"
        title="Saved"
      />,
    );
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });
});
