import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { hasIcon, Icon, resolveIcon } from "./Icon";

// Mounted React tests: require the UI Kit workspace and Vitest/jsdom.
describe("Icon named Lucide resolver", () => {
  it("resolves exact, spaced and hyphenated names and rejects non-glyph exports", () => {
    expect(resolveIcon("Home")).toBeTruthy();
    expect(resolveIcon("file-spreadsheet")).toBe(resolveIcon("FileSpreadsheet"));
    expect(hasIcon("file_spreadsheet")).toBe(true);
    expect(hasIcon("NotARealIcon")).toBe(false);
    expect(hasIcon("icons")).toBe(false);
    expect(hasIcon("createLucideIcon")).toBe(false);
    expect(hasIcon("Icon")).toBe(false);
    expect(hasIcon("__proto__")).toBe(false);
  });

  it("keeps a 16px token-based default class and honours explicit size", () => {
    const { rerender, container } = render(<Icon name="Home" />);
    expect(container.querySelector("svg")).toHaveClass("h-4", "w-4");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<Icon name="Home" size={24} strokeWidth={3} className="text-success" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toHaveClass("h-4", "w-4");
    expect(svg).toHaveAttribute("width", "24");
    expect(svg).toHaveAttribute("height", "24");
    expect(svg).toHaveAttribute("stroke-width", "3");
    expect(svg).toHaveClass("text-success");
  });

  it("supports a meaningful named SVG without forcing decorative ARIA", () => {
    render(<Icon name="TriangleAlert" decorative={false} role="img" aria-label="Warning" />);
    const svg = screen.getByRole("img", { name: "Warning" });
    expect(svg).not.toHaveAttribute("aria-hidden", "true");
  });

  it("uses explicit fallback, suppresses fallback with null and honours custom fallback", () => {
    const { rerender, container } = render(<Icon name="NotARealIcon" fallbackIcon="CircleHelp" />);
    expect(container.querySelector("svg")).toBeTruthy();
    rerender(<Icon name="NotARealIcon" fallbackIcon={null} />);
    expect(container.querySelector("svg")).toBeNull();
    rerender(<Icon name="NotARealIcon" renderFallback={() => <span>Local fallback</span>} />);
    expect(screen.getByText("Local fallback")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Icon decorative ARIA precedence", () => {
  it("does not expose a decorative glyph when callers forward aria-hidden=false", () => {
    const { container } = render(<Icon name="Check" decorative aria-hidden={false} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("allows a meaningful standalone glyph to keep an explicit aria-hidden override", () => {
    const { container } = render(<Icon name="TriangleAlert" decorative={false} aria-hidden={false} role="img" aria-label="Warning" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByRole("img", { name: "Warning" })).toBeInTheDocument();
  });
});
