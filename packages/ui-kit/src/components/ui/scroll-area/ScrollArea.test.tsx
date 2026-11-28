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

  it("handles orientation prop correctly", () => {
    const { rerender } = render(
      <ScrollArea orientation="vertical">
        <div>Content</div>
      </ScrollArea>,
    );
    // Add more specific tests for orientation if possible
    // Here we just check it doesn't crash and renders children
    expect(screen.getByText("Content")).toBeInTheDocument();

    rerender(
      <ScrollArea orientation="horizontal">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();

    rerender(
      <ScrollArea orientation="both">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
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
        direction, scrollLeft, scrollWidth: 600, clientWidth: 200,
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
