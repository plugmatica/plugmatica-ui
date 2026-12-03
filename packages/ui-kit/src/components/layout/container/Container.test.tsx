import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Container } from "./Container";

describe("Container", () => {
  it("renders a div with default lg size and md vertical padding markers", () => {
    const { container } = render(<Container>Account overview</Container>);
    const root = container.querySelector('[data-slot="container"]');
    expect(root).toHaveAttribute("data-size", "lg");
    expect(root).toHaveAttribute("data-padding", "md");
    expect(root?.tagName).toBe("DIV");
    expect(screen.getByText("Account overview")).toBeInTheDocument();
  });
  it("supports all five size presets, including full width", () => {
    const { container, rerender } = render(
      <Container size="sm">Content</Container>,
    );
    for (const size of ["sm", "md", "lg", "xl", "full"] as const) {
      rerender(<Container size={size}>Content</Container>);
      expect(
        container.querySelector('[data-slot="container"]'),
      ).toHaveAttribute("data-size", size);
    }
  });
  it("supports all four vertical padding presets", () => {
    const { container, rerender } = render(
      <Container padding="none">Content</Container>,
    );
    for (const padding of ["none", "sm", "md", "lg"] as const) {
      rerender(<Container padding={padding}>Content</Container>);
      expect(
        container.querySelector('[data-slot="container"]'),
      ).toHaveAttribute("data-padding", padding);
    }
  });
  it("forwards ref, native attributes, className and style", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Container
        ref={ref}
        id="primary-container"
        className="owner-class"
        style={{ opacity: 0.8 }}
        aria-label="Primary region"
        data-owner="account"
      >
        Content
      </Container>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveAttribute("data-owner", "account");
    expect(ref.current).toHaveAttribute("aria-label", "Primary region");
    expect(ref.current).toHaveClass("pm-container", "owner-class");
    expect(ref.current?.style.opacity).toBe("0.8");
  });
  it("does not add a landmark role or tab stop to a neutral layout wrapper", () => {
    const { container } = render(
      <Container>
        <button type="button">Focusable child</button>
      </Container>,
    );
    const root = container.querySelector('[data-slot="container"]');
    expect(root).not.toHaveAttribute("role");
    expect(root).not.toHaveAttribute("tabindex");
    expect(
      screen.getByRole("button", { name: "Focusable child" }),
    ).toBeInTheDocument();
  });
});
