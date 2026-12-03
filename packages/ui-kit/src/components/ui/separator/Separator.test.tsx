import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Separator } from "./Separator";

describe("Separator", () => {
  it("defaults to semantic horizontal without a tab stop", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Separator
        ref={ref}
        aria-label="Section boundary"
        data-testid="boundary"
      />,
    );
    const divider = screen.getByRole("separator", { name: "Section boundary" });
    expect(divider).toHaveAttribute("data-orientation", "horizontal");
    expect(divider).toHaveAttribute("aria-orientation", "horizontal");
    expect(divider).not.toHaveAttribute("data-stretch");
    expect(divider).not.toHaveAttribute("tabindex");
    expect(ref.current).toBe(divider);
  });

  it("forces the decorative accessibility contract for conflicting inherited aria-hidden", () => {
    const { container } = render(
      <Separator
        decorative
        aria-hidden={false}
        role="separator"
        aria-label="Unused"
      />,
    );
    expect(container.querySelector('[data-slot="separator"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="separator"]'),
    ).not.toHaveAttribute("role");
    expect(
      container.querySelector('[data-slot="separator"]'),
    ).not.toHaveAttribute("aria-orientation");
  });

  it("preserves semantic caller ARIA and class overrides", () => {
    render(
      <Separator
        role="separator"
        aria-hidden={false}
        aria-describedby="help"
        className="consumer"
      />,
    );
    const divider = screen.getByRole("separator");
    expect(divider).toHaveAttribute("aria-hidden", "false");
    expect(divider).toHaveAttribute("aria-describedby", "help");
    expect(divider).toHaveClass("pm-separator", "consumer");
  });

  it("marks only stretched vertical separators with the data-stretch attribute", () => {
    const { rerender, container } = render(
      <Separator orientation="vertical" />,
    );
    const divider = container.querySelector('[data-slot="separator"]');
    expect(divider).toHaveAttribute("data-stretch", "");
    expect(divider).toHaveAttribute("aria-orientation", "vertical");
    rerender(<Separator orientation="vertical" stretch={false} />);
    expect(divider).not.toHaveAttribute("data-stretch");
    rerender(<Separator orientation="horizontal" stretch />);
    expect(divider).not.toHaveAttribute("data-stretch");
  });
});
