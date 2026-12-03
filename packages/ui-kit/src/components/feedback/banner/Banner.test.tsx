import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  it("renders basic non-announcing content and forwards native attrs", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <Banner
        ref={ref}
        title="Maintenance"
        description="Read the notice"
        id="maintenance"
        className="custom"
        data-test="banner"
      />,
    );
    const el = container.querySelector('[data-slot="banner"]');
    expect(el).toHaveAttribute("data-variant", "neutral");
    expect(el).toHaveClass("custom");
    expect(el).toHaveAttribute("data-test", "banner");
    expect(ref.current).toBe(el);
    expect(screen.getByText("Maintenance")).toBeInTheDocument();
    expect(screen.getByText("Read the notice")).toBeInTheDocument();
    expect(el).not.toHaveAttribute("role", "alert");
    expect(el).not.toHaveAttribute("role", "status");
  });

  it("renders variant icon as decorative and allows explicit suppression", () => {
    const { container, rerender } = render(
      <Banner variant="danger" title="Failed" />,
    );
    expect(
      container.querySelector('[data-slot="banner-icon"]'),
    ).toHaveAttribute("aria-hidden", "true");
    rerender(<Banner variant="danger" icon={null} title="Failed" />);
    expect(
      container.querySelector('[data-slot="banner-icon"]'),
    ).not.toBeInTheDocument();
    rerender(
      <Banner variant="warning" icon={<span>Custom</span>} title="Warning" />,
    );
    expect(
      container.querySelector('[data-slot="banner-icon"]'),
    ).toHaveTextContent("Custom");
  });

  it("renders numeric zero in content and action slots", () => {
    const { container } = render(
      <Banner icon={0} title={0} description={0} action={0} />,
    );
    expect(
      container.querySelector('[data-slot="banner-icon"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="banner-title"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="banner-description"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="banner-actions"]'),
    ).toHaveTextContent("0");
  });

  it("only calls onClose when the translated close control is activated", () => {
    const onClose = vi.fn();
    const { container } = render(
      <Banner variant="info" title="Notice" onClose={onClose} />,
    );
    const button = container.querySelector<HTMLButtonElement>(
      '[data-slot="banner-close"]',
    );
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-label");
    expect(button?.type).toBe("button");
    fireEvent.click(button!);
    expect(onClose).toHaveBeenCalledTimes(1);
    // Banner owns no hidden state: caller removes it in response to onClose.
    expect(container.querySelector('[data-slot="banner"]')).toBeInTheDocument();
  });

  it("preserves explicit live-region roles and consumer styles", () => {
    const { container } = render(
      <Banner
        role="status"
        aria-live="polite"
        style={{ maxWidth: "30rem" }}
        title="Saved"
      />,
    );
    expect(container.querySelector('[data-slot="banner"]')).toHaveAttribute(
      "role",
      "status",
    );
    expect(container.querySelector('[data-slot="banner"]')).toHaveAttribute(
      "aria-live",
      "polite",
    );
    expect(container.querySelector('[data-slot="banner"]')).toHaveStyle({
      maxWidth: "30rem",
    });
  });
});
