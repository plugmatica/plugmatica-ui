import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import {
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonText,
  SkeletonTitle,
} from "./Skeleton";

describe("Skeleton", () => {
  it("renders an inert decorative placeholder with forwarded ref, classes and attributes", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Skeleton
        ref={ref}
        className="my-width"
        title="Loading preview"
        data-testid="sk"
        style={{ width: 123 }}
      />,
    );
    const node = screen.getByTestId("sk");
    expect(node).toHaveAttribute("data-slot", "skeleton");
    expect(node).toHaveAttribute("aria-hidden", "true");
    expect(node).toHaveClass("pm-skeleton", "my-width");
    expect(node).toHaveStyle({ width: "123px" });
    expect(node).not.toHaveAttribute("tabindex");
    expect(ref.current).toBe(node);
  });

  it("forwards responsive dimensions to the placeholder and restores preset defaults", () => {
    const { rerender } = render(
      <SkeletonAvatar data-testid="sk" width={48} height={48} />,
    );
    const node = screen.getByTestId("sk");
    expect(node).toHaveStyle({ width: "48px", height: "48px" });
    expect(node).not.toHaveAttribute("width");
    expect(node).not.toHaveAttribute("height");
    rerender(
      <SkeletonAvatar
        data-testid="sk"
        width="75%"
        height={24}
        style={{ height: 32 }}
      />,
    );
    expect(node).toHaveStyle({ width: "75%", height: "32px" });
    rerender(<SkeletonAvatar data-testid="sk" />);
    expect(node.style.width).toBe("");
    expect(node.style.height).toBe("");
  });

  it("preserves explicit caller aria-hidden values", () => {
    render(<Skeleton data-testid="sk" aria-hidden={false} />);
    expect(screen.getByTestId("sk")).toHaveAttribute("aria-hidden", "false");
  });

  it("keeps the four preset classes and forwards consumer props", () => {
    const { container } = render(
      <>
        <SkeletonText data-testid="text" className="consumer-text" />
        <SkeletonTitle data-testid="title" />
        <SkeletonAvatar data-testid="avatar" />
        <SkeletonButton data-testid="button" />
      </>,
    );
    for (const [name, presetClass] of [
      ["text", "pm-skeleton-text"],
      ["title", "pm-skeleton-title"],
      ["avatar", "pm-skeleton-avatar"],
      ["button", "pm-skeleton-button"],
    ]) {
      const node = screen.getByTestId(name);
      expect(node).toHaveClass("pm-skeleton", presetClass);
      expect(node).toHaveAttribute("aria-hidden", "true");
    }
    expect(screen.getByTestId("text")).toHaveClass("consumer-text");
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
      4,
    );
  });
});
