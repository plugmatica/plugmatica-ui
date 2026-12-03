import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";
import IndicatorSizes from "./demo/scoped-indicators";

describe("Badge", () => {
  it("uses compact circular geometry for a single-character primitive value", () => {
    render(<Badge>3</Badge>);

    const badge = screen.getByText("3");
    expect(badge).toHaveAttribute("data-compact", "true");
    expect(badge).toHaveAttribute("data-numeric", "true");
  });

  it("keeps multi-character counts and labels as normal rounded badges", () => {
    const { rerender } = render(<Badge>12</Badge>);

    expect(screen.getByText("12")).not.toHaveAttribute("data-compact");
    expect(screen.getByText("12")).toHaveAttribute("data-numeric", "true");

    rerender(<Badge>Beta</Badge>);
    expect(screen.getByText("Beta")).not.toHaveAttribute("data-compact");
    expect(screen.getByText("Beta")).not.toHaveAttribute("data-numeric");
  });

  it("renders a semantic dot indicator without making it separate accessible content", () => {
    const { container } = render(
      <Badge variant="success" indicator="dot">
        Active
      </Badge>,
    );

    const badge = screen.getByText("Active").closest('[data-slot="badge"]');
    expect(badge).toHaveAttribute("data-has-indicator", "true");
    const indicator = container.querySelector(
      '.pm-badge-indicator[data-indicator="dot"]',
    );
    expect(indicator).not.toBeNull();
    expect(indicator).toHaveAttribute("aria-hidden", "true");
  });

  it("renders an opt-in live pulse indicator without adding accessible noise", () => {
    const { container } = render(
      <Badge variant="success" indicator="pulse">
        Live
      </Badge>,
    );

    const badge = screen.getByText("Live").closest('[data-slot="badge"]');
    expect(badge).toHaveAttribute("data-has-indicator", "true");
    const indicator = container.querySelector(
      '.pm-badge-indicator[data-indicator="pulse"]',
    );
    expect(indicator).not.toBeNull();
    expect(indicator).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps an indicated single-character badge in normal badge geometry instead of a counter circle", () => {
    render(<Badge indicator="dot">1</Badge>);

    const badge = screen.getByText("1").closest('[data-slot="badge"]');
    expect(badge).not.toHaveAttribute("data-compact");
    expect(badge).toHaveAttribute("data-numeric", "true");
  });
});

describe("Badge public contract", () => {
  it("preserves all semantic variants, size props, ref and caller overrides", () => {
    const ref = { current: null as HTMLSpanElement | null };
    const { rerender } = render(
      <Badge
        ref={ref}
        variant="outline"
        size="lg"
        className="consumer"
        aria-label="Backlog"
        style={{ opacity: 0.8 }}
      >
        25
      </Badge>,
    );
    const badge = screen.getByLabelText("Backlog");
    expect(badge.tagName).toBe("SPAN");
    expect(ref.current).toBe(badge);
    expect(badge).toHaveAttribute("data-variant", "outline");
    expect(badge).toHaveAttribute("data-size", "lg");
    expect(badge).toHaveClass("pm-badge", "consumer");
    expect(badge).toHaveStyle({ opacity: "0.8" });
    for (const variant of [
      "default",
      "secondary",
      "success",
      "warning",
      "info",
      "destructive",
      "outline",
    ] as const) {
      rerender(<Badge variant={variant}>Status</Badge>);
      expect(screen.getByText("Status")).toHaveAttribute(
        "data-variant",
        variant,
      );
    }
  });

  it("keeps element content and indicated single-character labels from collapsing into a circle", () => {
    const { rerender } = render(
      <Badge>
        <strong>A</strong>
      </Badge>,
    );
    expect(
      screen.getByText("A").closest('[data-slot="badge"]'),
    ).not.toHaveAttribute("data-compact");
    rerender(<Badge indicator="dot">7</Badge>);
    expect(screen.getByText("7")).not.toHaveAttribute("data-compact");
    expect(screen.getByText("7")).toHaveAttribute("data-numeric", "true");
  });

  it("keeps icon indicators decorative and the label accessible", () => {
    const { container } = render(
      <Badge
        variant="info"
        indicator={<svg data-testid="status-icon" aria-label="decorative" />}
      >
        Verified
      </Badge>,
    );
    expect(screen.getByText("Verified")).toHaveAttribute(
      "data-has-indicator",
      "true",
    );
    expect(container.querySelector('[data-indicator="icon"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

// compact metadata preserves numeric zero and intentional status indicators.
describe("Badge edge content and scope", () => {
  it("recognizes zero as a numeric compact counter", () => {
    render(<Badge>{0}</Badge>);
    expect(screen.getByText("0")).toHaveAttribute("data-compact", "true");
    expect(screen.getByText("0")).toHaveAttribute("data-numeric", "true");
  });
  it("does not collapse a single digit when decorated by an indicator", () => {
    render(<Badge indicator="dot">0</Badge>);
    expect(screen.getByText("0")).not.toHaveAttribute("data-compact");
    expect(screen.getByText("0")).toHaveAttribute("data-has-indicator", "true");
  });
});

describe("Badge indicator size demo", () => {
  it("compares the three public size presets without presentation overrides", () => {
    const { container } = render(<IndicatorSizes />);
    const badges = Array.from(
      container.querySelectorAll('[data-slot="badge"]'),
    );
    expect(badges.map((badge) => badge.getAttribute("data-size"))).toEqual([
      "sm",
      "md",
      "lg",
    ]);
    expect(
      badges.every((badge) => badge.querySelector('[data-indicator="dot"]')),
    ).toBe(true);
  });
});
