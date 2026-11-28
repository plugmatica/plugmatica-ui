import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spacer } from "./Spacer";

describe("Spacer", () => {
  it("defaults to an accessible, decorative vertical medium gap", () => {
    render(<Spacer data-testid="gap" />);
    const gap = screen.getByTestId("gap");
    expect(gap).toHaveAttribute("data-slot", "spacer");
    expect(gap).toHaveAttribute("data-axis", "y");
    expect(gap).toHaveAttribute("data-size", "md");
    expect(gap).toHaveAttribute("aria-hidden", "true");
    expect(gap).toBeEmptyDOMElement();
  });

  it("forwards a DOM ref, className, style, axis and size", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Spacer
        ref={ref}
        axis="x"
        size="xl"
        className="custom-spacer"
        style={{ flexGrow: 1 }}
        data-testid="custom-gap"
      />,
    );
    expect(ref.current).toBe(screen.getByTestId("custom-gap"));
    expect(ref.current).toHaveAttribute("data-axis", "x");
    expect(ref.current).toHaveAttribute("data-size", "xl");
    expect(ref.current).toHaveClass("pm-spacer", "custom-spacer");
    expect(ref.current).toHaveStyle({ flexGrow: 1 });
  });
});
