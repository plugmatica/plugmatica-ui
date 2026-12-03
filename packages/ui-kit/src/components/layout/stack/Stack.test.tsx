import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { HStack, Stack } from "./Stack";

describe("Stack", () => {
  it("stretches columns and starts rows by default", () => {
    const { rerender } = render(<Stack data-testid="stack">Content</Stack>);
    expect(screen.getByTestId("stack")).toHaveAttribute(
      "data-direction",
      "column",
    );
    expect(screen.getByTestId("stack")).toHaveAttribute(
      "data-align",
      "stretch",
    );
    expect(screen.getByTestId("stack")).toHaveAttribute("data-gap", "md");
    expect(screen.getByTestId("stack")).toHaveAttribute(
      "data-justify",
      "start",
    );
    expect(screen.getByTestId("stack")).toHaveAttribute("data-wrap", "nowrap");
    rerender(
      <Stack direction="row" data-testid="stack">
        Content
      </Stack>,
    );
    expect(screen.getByTestId("stack")).toHaveAttribute(
      "data-direction",
      "row",
    );
    expect(screen.getByTestId("stack")).toHaveAttribute("data-align", "start");
  });

  it.each(["column", "row"] as const)(
    "preserves explicit cross-axis alignment for %s stacks",
    (direction) => {
      const { rerender } = render(
        <Stack direction={direction} align="stretch" data-testid="stack">
          Content
        </Stack>,
      );
      const stack = screen.getByTestId("stack");
      for (const align of [
        "stretch",
        "start",
        "center",
        "end",
        "baseline",
      ] as const) {
        rerender(
          <Stack direction={direction} align={align} data-testid="stack">
            Content
          </Stack>,
        );
        expect(stack).toHaveAttribute("data-align", align);
      }
      rerender(
        <Stack direction={direction} data-testid="stack">
          Content
        </Stack>,
      );
      expect(stack).toHaveAttribute(
        "data-align",
        direction === "column" ? "stretch" : "start",
      );
    },
  );

  it("HStack always selects row direction but preserves explicit alignment", () => {
    const { rerender } = render(<HStack data-testid="stack">Content</HStack>);
    expect(screen.getByTestId("stack")).toHaveAttribute("data-align", "start");
    rerender(
      <HStack direction="column" align="center" data-testid="stack">
        Content
      </HStack>,
    );
    expect(screen.getByTestId("stack")).toHaveAttribute(
      "data-direction",
      "row",
    );
    expect(screen.getByTestId("stack")).toHaveAttribute("data-align", "center");
  });

  it("preserves all spacing/alignment props, ref, aria, className, and DOM style override", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Stack
        ref={ref}
        data-testid="stack"
        role="group"
        aria-label="Actions"
        direction="row"
        gap="xl"
        align="baseline"
        justify="evenly"
        wrap
        className="custom-class"
        style={{ gap: "18px" }}
      >
        Content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    expect(ref.current).toBe(stack);
    expect(stack).toHaveClass("pm-stack", "custom-class");
    for (const [attribute, value] of Object.entries({
      "data-direction": "row",
      "data-gap": "xl",
      "data-align": "baseline",
      "data-justify": "evenly",
      "data-wrap": "wrap",
      role: "group",
      "aria-label": "Actions",
    }))
      expect(stack).toHaveAttribute(attribute, value);
    expect(stack).toHaveStyle({ gap: "18px" });
  });

  it("opts into token padding/flex sizing without leaking React props into the DOM", () => {
    const { rerender } = render(
      <Stack
        data-testid="stack"
        fullWidth
        grow
        shrink
        padding="sm"
        paddingBlock="xs"
        indent="lg"
      >
        Content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    for (const attribute of ["data-full-width", "data-grow", "data-shrink"])
      expect(stack).toHaveAttribute(attribute);
    expect(stack).toHaveAttribute("data-padding", "sm");
    expect(stack).toHaveAttribute("data-padding-block", "xs");
    expect(stack).toHaveAttribute("data-indent", "lg");
    expect(stack).not.toHaveAttribute("fullWidth");
    rerender(<Stack data-testid="stack">Content</Stack>);
    for (const attr of [
      "data-full-width",
      "data-grow",
      "data-shrink",
      "data-padding",
      "data-padding-block",
      "data-indent",
    ])
      expect(stack).not.toHaveAttribute(attr);
  });

  it("accepts responsive width on Stack and HStack without leaking a DOM attribute", () => {
    const { rerender } = render(
      <Stack data-testid="stack" width={320} shrink>
        Content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    expect(stack).toHaveStyle({ width: "320px" });
    expect(stack).not.toHaveAttribute("width");
    rerender(
      <HStack data-testid="stack" width="75%">
        Content
      </HStack>,
    );
    expect(screen.getByTestId("stack")).toHaveStyle({ width: "75%" });
    rerender(
      <Stack data-testid="stack" width={320} style={{ width: 200 }}>
        Content
      </Stack>,
    );
    expect(screen.getByTestId("stack")).toHaveStyle({ width: "200px" });
    rerender(<Stack data-testid="stack">Content</Stack>);
    expect(screen.getByTestId("stack").style.width).toBe("");
  });

  it("bounds block height and preserves explicit style overrides on Stack and HStack", () => {
    const { rerender } = render(
      <Stack data-testid="stack" height={240} shrink>
        Content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    expect(stack).toHaveStyle({ height: "240px" });
    expect(stack).not.toHaveAttribute("height");
    expect(stack).toHaveAttribute("data-shrink");
    rerender(
      <HStack data-testid="stack" height="50%">
        Content
      </HStack>,
    );
    expect(screen.getByTestId("stack")).toHaveStyle({ height: "50%" });
    rerender(
      <Stack
        data-testid="stack"
        width={320}
        height={240}
        style={{ height: 160 }}
      >
        Content
      </Stack>,
    );
    expect(screen.getByTestId("stack")).toHaveStyle({
      width: "320px",
      height: "160px",
    });
    rerender(<Stack data-testid="stack">Content</Stack>);
    expect(screen.getByTestId("stack").style.height).toBe("");
  });

  it("supports native hidden and semantic HTML attributes", () => {
    render(
      <Stack hidden dir="rtl" data-testid="stack">
        Hidden content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    expect(stack).toHaveAttribute("hidden");
    expect(stack).toHaveAttribute("dir", "rtl");
    // Display behavior is verified in the real compiled-CSS Chromium probe.
  });
});
