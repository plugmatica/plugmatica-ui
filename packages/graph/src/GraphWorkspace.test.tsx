import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GraphWorkspace } from "./GraphWorkspace";

beforeEach(() => {
  // Layout measurement is browser-owned; these tests assert notice/canvas lifetime.
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 0),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("GraphWorkspace canvas notice", () => {
  for (const compact of [false, true]) {
    it(`keeps the canvas mounted and renders a single accessible notice (compact=${compact})`, () => {
      vi.stubGlobal("matchMedia", () => ({
        matches: compact,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));
      const props = {
        palette: "Palette",
        inspector: "Inspector",
        canvas: <button>Canvas action</button>,
        defaultPaletteOpen: false,
        defaultInspectorOpen: false,
        paletteCollapsible: true,
        inspectorCollapsible: true,
      };
      const { rerender } = render(
        <GraphWorkspace {...props} canvasNotice="Saved" />,
      );
      const canvas = screen.getByRole("button", { name: "Canvas action" });
      expect(screen.getAllByRole("status")).toHaveLength(1);
      expect(screen.getByRole("status").textContent).toBe("Saved");
      rerender(<GraphWorkspace {...props} />);
      expect(screen.queryByRole("status")).toBeNull();
      expect(screen.getByRole("button", { name: "Canvas action" })).toBe(
        canvas,
      );
    });
  }
});

describe("GraphWorkspace compact sheet isolation", () => {
  it("starts with both compact sheets closed even when both desktop rails default open", async () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <GraphWorkspace
        palette="Palette content"
        inspector="Inspector content"
        canvas="Canvas content"
      />,
    );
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
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <GraphWorkspace
        palette="Palette"
        inspector="Inspector"
        canvas="Canvas"
        showCollapsedRailControls={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Nodes" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Inspector" })).toBeTruthy();
  });
});

describe("GraphWorkspace embedded width", () => {
  it("resolves the initial compact mode and viewport height before the first animation frame", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const originalBounds = Element.prototype.getBoundingClientRect;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function (this: Element) {
        return this.classList.contains("pm-graph-workspace")
          ? new DOMRect(0, 88, 928, 560)
          : originalBounds.call(this);
      },
    );
    render(
      <GraphWorkspace
        ariaLabel="Initial workspace"
        palette="Palette content"
        inspector="Inspector content"
        canvas="Canvas content"
      />,
    );
    const workspace = screen.getByRole("region", { name: "Initial workspace" });
    expect(workspace.classList.contains("pm-graph-workspace--compact")).toBe(
      true,
    );
    expect(workspace.style.height).toBe(
      `${Math.max(360, Math.floor(window.innerHeight - 88 - 12))}px`,
    );
    expect(screen.getByRole("button", { name: "Nodes" })).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("coalesces embedded width notifications into a frame and retains desktop rail state", async () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    let frameId = 0;
    const frames = new Map<number, FrameRequestCallback>();
    const requestFrame = vi.fn((callback: FrameRequestCallback) => {
      const id = ++frameId;
      frames.set(id, callback);
      return id;
    });
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    vi.stubGlobal(
      "cancelAnimationFrame",
      vi.fn((id: number) => {
        frames.delete(id);
      }),
    );
    const flushFrames = () =>
      act(() => {
        const pending = [...frames.values()];
        frames.clear();
        for (const callback of pending) callback(performance.now());
      });
    const observers: Array<{
      notify: ResizeObserverCallback;
      elements: Element[];
      instance: ResizeObserver;
    }> = [];
    class TestResizeObserver {
      entry: (typeof observers)[number];
      constructor(notify: ResizeObserverCallback) {
        this.entry = {
          notify,
          elements: [],
          instance: this as unknown as ResizeObserver,
        };
        observers.push(this.entry);
      }
      observe(element: Element) {
        this.entry.elements.push(element);
      }
      unobserve(element: Element) {
        this.entry.elements = this.entry.elements.filter(
          (item) => item !== element,
        );
      }
      disconnect() {
        this.entry.elements = [];
      }
    }
    vi.stubGlobal("ResizeObserver", TestResizeObserver);
    const { unmount } = render(
      <GraphWorkspace
        ariaLabel="Embedded workspace"
        palette="Palette content"
        inspector="Inspector content"
        canvas="Canvas content"
        paletteCollapsible
        defaultPaletteOpen={false}
        showCollapsedRailControls={false}
      />,
    );
    const workspace = screen.getByRole("region", {
      name: "Embedded workspace",
    });
    const observer = observers.find((entry) =>
      entry.elements.includes(workspace),
    );
    expect(observer).toBeDefined();
    expect(screen.queryByText("Palette content")).toBeNull();
    expect(screen.getByText("Inspector content")).toBeTruthy();
    let width = 640;
    vi.spyOn(workspace, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, 0, width, 400),
    );
    const beforeNotifications = requestFrame.mock.calls.length;
    act(() => {
      observer!.notify([], observer!.instance);
      observer!.notify([], observer!.instance);
    });
    expect(requestFrame.mock.calls.length).toBe(beforeNotifications + 1);
    expect(screen.queryByRole("button", { name: "Nodes" })).toBeNull();
    flushFrames();
    expect(screen.getByRole("button", { name: "Nodes" })).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Nodes" }));
    expect(screen.getByRole("dialog", { name: "Nodes" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    width = 1200;
    act(() => observer!.notify([], observer!.instance));
    flushFrames();
    expect(screen.queryByRole("button", { name: "Nodes" })).toBeNull();
    expect(screen.queryByText("Palette content")).toBeNull();
    expect(screen.getByText("Inspector content")).toBeTruthy();

    width = 640;
    act(() => observer!.notify([], observer!.instance));
    const queued = requestFrame.mock.results.at(-1)!.value;
    expect(frames.has(queued)).toBe(true);
    unmount();
    expect(frames.has(queued)).toBe(false);
    expect(observer!.elements).toEqual([]);
  });
});
