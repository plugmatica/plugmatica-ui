import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Textarea } from "./Textarea";
import * as React from "react";

describe("Textarea Component", () => {
  it("shows character count when showCount is true", () => {
    render(<Textarea defaultValue="Hello" showCount />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("shows current and max count when maxLength is provided", () => {
    render(<Textarea defaultValue="Hello" showCount maxLength={10} />);
    expect(screen.getByText("5 / 10")).toBeInTheDocument();
  });

  it("updates count when text changes", () => {
    render(<Textarea showCount />);
    const textarea = screen.getByRole("textbox");

    fireEvent.change(textarea, { target: { value: "New text" } });
    expect(screen.getByText("8")).toBeInTheDocument();
  });

  it("applies error state only after blur when under minLength", () => {
    render(<Textarea defaultValue="123" showCount minLength={5} />);
    const textarea = screen.getByRole("textbox");

    // Before blur: no error
    expect(
      screen.queryByText("Minimum 5 characters required."),
    ).not.toBeInTheDocument();

    // Blur: should show error
    fireEvent.blur(textarea);
    expect(
      screen.getByText("Minimum 5 characters required."),
    ).toBeInTheDocument();

    const count = screen.getByText("3");
    expect(count).toHaveAttribute("data-error", "true");
  });
});

describe("Textarea accessibility and runtime contracts", () => {
  it("preserves consumer help IDs and links the counter with a stable generated ID", () => {
    const { rerender } = render(
      <>
        <span id="external-help">Further guidance</span>
        <label htmlFor="note">Note</label>
        <Textarea
          id="note"
          defaultValue="Hello"
          showCount
          maxLength={20}
          aria-describedby="external-help"
        />
      </>,
    );
    const field = screen.getByRole("textbox", { name: "Note" });
    const ids = field.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe("external-help");
    expect(document.getElementById(ids[1])).toHaveTextContent("5 / 20");

    rerender(
      <>
        <span id="external-help">Further guidance</span>
        <label htmlFor="note">Note</label>
        <Textarea
          id="note"
          defaultValue="Hello"
          showCount
          maxLength={20}
          aria-describedby="external-help"
        />
      </>,
    );
    expect(field.getAttribute("aria-describedby")?.split(/\s+/)[1]).toBe(
      ids[1],
    );
  });

  it("links the generated minimum-length alert after blur and removes it on recovery", () => {
    const App = () => {
      const [text, setText] = React.useState("abc");
      return (
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          minLength={8}
          aria-describedby="help"
          showCount
        />
      );
    };
    render(
      <>
        <p id="help">Help text</p>
        <App />
      </>,
    );
    const field = screen.getByRole("textbox");
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    fireEvent.blur(field);
    expect(field).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Minimum 8 characters required.");
    const refs = field.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
    expect(refs).toHaveLength(3);
    expect(refs[0]).toBe("help");
    expect(document.getElementById(refs[1])).toHaveTextContent("3");
    expect(document.getElementById(refs[2])).toBe(alert);
    fireEvent.change(field, { target: { value: "Long enough now" } });
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(field.getAttribute("aria-describedby")?.split(/\s+/)).toHaveLength(
      2,
    );
  });

  it("allows an explicitly supplied aria-invalid state and native disabled/readOnly props", () => {
    render(
      <Textarea
        aria-label="Review"
        aria-invalid={false}
        invalid
        disabled
        readOnly
        name="review"
      />,
    );
    const field = screen.getByRole("textbox", { name: "Review" });
    expect(field).toHaveAttribute("aria-invalid", "false");
    expect(field).toBeDisabled();
    expect(field).toHaveAttribute("readonly");
    expect(field).toHaveAttribute("name", "review");
  });

  it("preserves external onChange and onBlur callbacks and defaultValue editing", () => {
    const change = vi.fn();
    const blur = vi.fn();
    render(
      <Textarea
        aria-label="Description"
        defaultValue="First"
        onChange={change}
        onBlur={blur}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Description" });
    expect(field).toHaveValue("First");
    fireEvent.change(field, { target: { value: "Second" } });
    expect(field).toHaveValue("Second");
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.blur(field);
    expect(blur).toHaveBeenCalledTimes(1);
  });

  it("does not invent a minimum-length error for an optional empty textarea", () => {
    render(<Textarea aria-label="Optional note" minLength={10} />);
    const field = screen.getByRole("textbox", { name: "Optional note" });
    fireEvent.blur(field);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(field).not.toHaveAttribute("aria-invalid", "true");
  });

  it("does not collide counter/error references between two instances", () => {
    render(
      <>
        <Textarea
          aria-label="First"
          showCount
          minLength={5}
          defaultValue="aa"
        />
        <Textarea
          aria-label="Second"
          showCount
          minLength={5}
          defaultValue="bb"
        />
      </>,
    );
    for (const field of screen.getAllByRole("textbox")) fireEvent.blur(field);
    const first =
      screen
        .getByRole("textbox", { name: "First" })
        .getAttribute("aria-describedby")
        ?.split(/\s+/) ?? [];
    const second =
      screen
        .getByRole("textbox", { name: "Second" })
        .getAttribute("aria-describedby")
        ?.split(/\s+/) ?? [];
    expect(first).toHaveLength(2);
    expect(second).toHaveLength(2);
    expect(first[0]).not.toBe(second[0]);
    expect(first[1]).not.toBe(second[1]);
  });

  it("forwards the underlying native textarea ref", () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="Ref target" />);
    expect(ref.current).toBe(
      screen.getByRole("textbox", { name: "Ref target" }),
    );
  });
});

describe("Textarea auto-resize geometry lifecycle", () => {
  const style = { lineHeight: "20px", padding: "8px", border: "1px solid" };
  const heightProperty = "--_pm-textarea-auto-height";

  it("measures padding and borders, clamps to the row bounds, and shrinks on edits", () => {
    const { rerender } = render(
      <Textarea
        value="Short"
        autoResize
        minRows={2}
        maxRows={4}
        style={style}
      />,
    );
    const field = screen.getByRole("textbox") as HTMLTextAreaElement;
    let scrollHeight = 76;
    Object.defineProperty(field, "scrollHeight", {
      configurable: true,
      get: () => scrollHeight,
    });
    rerender(
      <Textarea
        value="Three lines"
        autoResize
        minRows={2}
        maxRows={4}
        style={style}
      />,
    );
    expect(field.style.getPropertyValue(heightProperty)).toBe("78px");
    scrollHeight = 300;
    rerender(
      <Textarea
        value="Many lines"
        autoResize
        minRows={2}
        maxRows={4}
        style={style}
      />,
    );
    expect(field.style.getPropertyValue(heightProperty)).toBe("98px");
    expect(field.style.getPropertyValue("--_pm-textarea-auto-overflow")).toBe(
      "",
    );
    scrollHeight = 36;
    rerender(
      <Textarea
        value="Short again"
        autoResize
        minRows={2}
        maxRows={4}
        style={style}
      />,
    );
    expect(field.style.getPropertyValue(heightProperty)).toBe("58px");
  });

  it("remeasures on wrapper width changes and disconnects the observer", () => {
    let callback: ResizeObserverCallback | undefined;
    let width = 320;
    const disconnect = vi.fn();
    const observe = vi.fn();
    class Observer {
      constructor(next: ResizeObserverCallback) {
        callback = next;
      }
      observe = observe;
      disconnect = disconnect;
      unobserve() {}
    }
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const rect = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains("pm-textarea-wrapper")
          ? ({ ...originalRect.call(this), width } as DOMRect)
          : originalRect.call(this);
      });
    vi.stubGlobal("ResizeObserver", Observer);
    try {
      const { unmount } = render(
        <Textarea
          defaultValue="Wrapped notes"
          autoResize
          minRows={1}
          style={style}
        />,
      );
      const field = screen.getByRole("textbox") as HTMLTextAreaElement;
      const wrapper = field.parentElement;
      expect(observe).toHaveBeenCalledWith(wrapper);
      Object.defineProperty(field, "scrollHeight", {
        configurable: true,
        value: 96,
      });
      const before = field.style.getPropertyValue(heightProperty);
      const notify = () => callback?.([], {} as ResizeObserver);
      notify();
      expect(field.style.getPropertyValue(heightProperty)).toBe(before);
      width = 160;
      notify();
      expect(field.style.getPropertyValue(heightProperty)).toBe("98px");
      unmount();
      expect(disconnect).toHaveBeenCalledTimes(1);
    } finally {
      rect.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("removes only component-owned sizing when autoResize is turned off", () => {
    const { rerender } = render(
      <Textarea
        defaultValue="Notes"
        autoResize
        style={{ ...style, height: 150 }}
      />,
    );
    const field = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(field.style.getPropertyValue(heightProperty)).not.toBe("");
    rerender(
      <Textarea
        defaultValue="Notes"
        autoResize={false}
        style={{ ...style, height: 150 }}
      />,
    );
    expect(field).not.toHaveAttribute("data-auto-resize");
    expect(field.style.getPropertyValue(heightProperty)).toBe("");
    expect(field.style.height).toBe("150px");
  });
});
