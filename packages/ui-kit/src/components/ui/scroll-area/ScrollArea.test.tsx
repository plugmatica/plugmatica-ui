import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ScrollArea } from "./ScrollArea";
import { getHorizontalShadowVisibility } from "./scrollAreaShadows";

describe("ScrollArea", () => {
  it("renders correctly with default props", () => {
    render(
      <ScrollArea style={{ height: "200px" }}>
        <div style={{ height: "400px" }}>Scroll Content</div>
      </ScrollArea>,
    );
    expect(screen.getByText("Scroll Content")).toBeInTheDocument();
  });

  it("supports bounded dimensions and names the actual keyboard-scrollable viewport", () => {
    const { container, rerender } = render(
      <ScrollArea
        width={256}
        height={192}
        viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Events" }}
      >
        Events content
      </ScrollArea>,
    );
    const root = container.querySelector(".pm-scroll-area");
    const viewport = screen.getByRole("region", { name: "Events" });
    expect(root).toHaveStyle({ width: "256px", height: "192px" });
    expect(root).not.toHaveAttribute("width");
    expect(root).not.toHaveAttribute("viewportProps");
    expect(viewport).toHaveClass("pm-scroll-area-viewport");
    expect(viewport).toHaveAttribute("tabindex", "0");
    viewport.focus();
    expect(viewport).toHaveFocus();
    rerender(
      <ScrollArea width="100%" height={192} style={{ height: 240 }}>
        Events content
      </ScrollArea>,
    );
    expect(root).toHaveStyle({ width: "100%", height: "240px" });
    rerender(<ScrollArea>Events content</ScrollArea>);
    expect((root as HTMLElement).style.width).toBe("");
    expect((root as HTMLElement).style.height).toBe("");
  });

  it("handles orientation prop correctly", () => {
    const { rerender } = render(
      <ScrollArea orientation="vertical">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(
      screen.getByText("Content").closest(".pm-scroll-area"),
    ).toHaveAttribute("data-orientation", "vertical");

    rerender(
      <ScrollArea orientation="horizontal">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(
      screen.getByText("Content").closest(".pm-scroll-area"),
    ).toHaveAttribute("data-orientation", "horizontal");

    rerender(
      <ScrollArea orientation="both">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(
      screen.getByText("Content").closest(".pm-scroll-area"),
    ).toHaveAttribute("data-orientation", "both");
  });

  it("handles visibility prop correctly", () => {
    const { rerender } = render(
      <ScrollArea visibility="auto">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();

    rerender(
      <ScrollArea visibility="hidden">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("normalizes negative RTL scroll offset, overscroll and threshold noise", () => {
    const sample = (direction: "ltr" | "rtl", scrollLeft: number) =>
      getHorizontalShadowVisibility({
        direction,
        scrollLeft,
        scrollWidth: 600,
        clientWidth: 200,
      });
    expect(sample("rtl", 0)).toEqual({ left: true, right: false });
    expect(sample("rtl", -400)).toEqual({ left: false, right: true });
    expect(sample("rtl", -200)).toEqual({ left: true, right: true });
    expect(sample("ltr", 0)).toEqual({ left: false, right: true });
    expect(sample("ltr", 400)).toEqual({ left: true, right: false });
    expect(sample("ltr", 2)).toEqual({ left: false, right: true });
    expect(sample("rtl", -900)).toEqual({ left: false, right: true });
  });

  it("places horizontal shadows on the physical edges in RTL and LTR", () => {
    const { container, rerender } = render(
      <div dir="rtl">
        <ScrollArea orientation="horizontal" showShadow>
          <div>Wide content</div>
        </ScrollArea>
      </div>,
    );
    const viewport = container.querySelector(
      ".pm-scroll-area-viewport",
    ) as HTMLDivElement;
    Object.defineProperties(viewport, {
      scrollWidth: { configurable: true, value: 600 },
      clientWidth: { configurable: true, value: 200 },
      scrollLeft: { configurable: true, writable: true, value: 0 },
    });
    const left = container.querySelector(".pm-scroll-area-shadow--left");
    const right = container.querySelector(".pm-scroll-area-shadow--right");
    fireEvent.scroll(viewport);
    expect(left).toHaveClass("pm-scroll-area-shadow--visible");
    expect(right).not.toHaveClass("pm-scroll-area-shadow--visible");

    viewport.scrollLeft = -400;
    fireEvent.scroll(viewport);
    expect(left).not.toHaveClass("pm-scroll-area-shadow--visible");
    expect(right).toHaveClass("pm-scroll-area-shadow--visible");

    rerender(
      <div dir="ltr">
        <ScrollArea orientation="horizontal" showShadow>
          <div>Wide content</div>
        </ScrollArea>
      </div>,
    );
    viewport.scrollLeft = 0;
    fireEvent.scroll(viewport);
    expect(left).not.toHaveClass("pm-scroll-area-shadow--visible");
    expect(right).toHaveClass("pm-scroll-area-shadow--visible");
    viewport.scrollLeft = 400;
    fireEvent.scroll(viewport);
    expect(left).toHaveClass("pm-scroll-area-shadow--visible");
    expect(right).not.toHaveClass("pm-scroll-area-shadow--visible");
  });

  it("renders shadow overlays when enabled", () => {
    const { container } = render(
      <ScrollArea showShadow>
        <div style={{ height: "400px" }}>Long Content</div>
      </ScrollArea>,
    );

    // Check for shadow divs using their class names
    const shadows = container.querySelectorAll(".pm-scroll-area-shadow");
    expect(shadows.length).toBe(2);
    expect(
      container.querySelector(".pm-scroll-area-shadow--top"),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".pm-scroll-area-shadow--bottom"),
    ).toBeInTheDocument();
  });
});
