import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GraphWorkspace } from "./GraphWorkspace";

beforeEach(() => {
  // Layout measurement is browser-owned; these tests assert notice/canvas lifetime.
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 0));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("GraphWorkspace canvas notice", () => {
  for (const compact of [false, true]) {
    it(`keeps the canvas mounted and renders a single accessible notice (compact=${compact})`, () => {
      vi.stubGlobal("matchMedia", () => ({ matches: compact, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
      const props = { palette: "Palette", inspector: "Inspector", canvas: <button>Canvas action</button>, defaultPaletteOpen: false, defaultInspectorOpen: false, paletteCollapsible: true, inspectorCollapsible: true };
      const { rerender } = render(<GraphWorkspace {...props} canvasNotice="Saved" />);
      const canvas = screen.getByRole("button", { name: "Canvas action" });
      expect(screen.getAllByRole("status")).toHaveLength(1);
      expect(screen.getByRole("status").textContent).toBe("Saved");
      rerender(<GraphWorkspace {...props} />);
      expect(screen.queryByRole("status")).toBeNull();
      expect(screen.getByRole("button", { name: "Canvas action" })).toBe(canvas);
    });
  }
});

describe("GraphWorkspace compact sheet isolation", () => {
  it("starts with both compact sheets closed even when both desktop rails default open", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<GraphWorkspace palette="Palette content" inspector="Inspector content" canvas="Canvas content" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Nodes" }));
    expect(screen.getByRole("dialog", { name: "Nodes" })).toBeTruthy();
    // The Nodes sheet is modal: the compact toolbar is intentionally hidden
    // from accessibility queries until the sheet is dismissed. Close it as a
    // user would before opening the other mutually exclusive sheet.
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Nodes" })).toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Inspector" }));
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    expect(screen.getByRole("dialog", { name: "Inspector" })).toBeTruthy();
  });
  it("keeps compact toolbar available without desktop floating rail controls", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<GraphWorkspace palette="Palette" inspector="Inspector" canvas="Canvas" showCollapsedRailControls={false} />);
    expect(screen.getByRole("button", { name: "Nodes" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Inspector" })).toBeTruthy();
  });
});
