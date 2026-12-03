import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Avatar } from "./Avatar";
import InList from "./demo/in-list";

describe("Avatar", () => {
  it("exposes a named fallback when the image is missing", () => {
    const { container } = render(
      <Avatar alt="Alex Morgan" fallback="AM" size="lg" shape="square" />,
    );
    const avatar = screen.getByRole("img", { name: "Alex Morgan" });
    expect(avatar).toHaveAttribute("data-size", "lg");
    expect(avatar).toHaveAttribute("data-shape", "square");
    expect(avatar).toHaveTextContent("AM");
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("hides decorative fallback content from assistive technology", () => {
    const { container } = render(<Avatar alt="" fallback="Decoration" />);
    expect(container.querySelector("[data-slot='avatar']")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("recovers from a failed image when the source changes, preserving callbacks", () => {
    const onError = vi.fn();
    const onLoad = vi.fn();
    const props = {
      alt: "Alex Morgan",
      fallback: "AM",
      imgProps: { onError, onLoad },
    };
    const { rerender } = render(<Avatar {...props} src="/missing.png" />);
    const image = screen.getByRole("img", { name: "Alex Morgan" });
    expect(image).toHaveAttribute("src", "/missing.png");
    fireEvent.error(image);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("img", { name: "Alex Morgan" })).toHaveTextContent(
      "AM",
    );
    expect(screen.queryByRole("img", { name: "Alex Morgan" })?.tagName).toBe(
      "DIV",
    );

    rerender(<Avatar {...props} src="/new-image.png" />);
    const replacement = screen.getByRole("img", { name: "Alex Morgan" });
    expect(replacement.tagName).toBe("IMG");
    expect(replacement).toHaveAttribute("src", "/new-image.png");
    fireEvent.load(replacement);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it("lets callers override nonvisual image fetch hints", () => {
    render(
      <Avatar
        alt="Alex Morgan"
        src="/avatar.png"
        imgProps={{
          loading: "eager",
          decoding: "sync",
          referrerPolicy: "no-referrer",
        }}
      />,
    );
    const image = screen.getByRole("img", { name: "Alex Morgan" });
    expect(image).toHaveAttribute("loading", "eager");
    expect(image).toHaveAttribute("decoding", "sync");
    expect(image).toHaveAttribute("referrerpolicy", "no-referrer");
  });
});

// Accessibility: alt="" must remain decorative even if a caller
// forwards an incompatible ARIA attribute through the div HTML props.
describe("Avatar decorative name precedence", () => {
  it("keeps alt-empty fallback hidden from assistive technology", () => {
    const { container } = render(
      <Avatar
        alt=""
        fallback="Decorative"
        aria-hidden={false}
        aria-label="Not an identity"
      />,
    );
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("still forwards ordinary caller class and image fetch hints", () => {
    const { container } = render(
      <Avatar
        alt="Named"
        fallback="N"
        className="custom-avatar"
        data-testid="identity"
      />,
    );
    expect(container.querySelector(".pm-avatar")).toHaveClass("custom-avatar");
    expect(screen.getByRole("img", { name: "Named" })).toHaveAttribute(
      "data-testid",
      "identity",
    );
  });
});

describe("Avatar list composition", () => {
  it("uses the public List with two decorative avatars and readable member details", () => {
    const { container } = render(<InList />);
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Alex Morgan")).toBeInTheDocument();
    expect(screen.getByText("jordan@example.com")).toBeInTheDocument();
    const avatars = Array.from(
      container.querySelectorAll('[data-slot="avatar"]'),
    );
    expect(avatars).toHaveLength(2);
    expect(
      avatars.every((avatar) => avatar.getAttribute("aria-hidden") === "true"),
    ).toBe(true);
  });
});
