import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Mentions } from "./Mentions";

afterEach(() => vi.useRealTimers());

describe("Mentions", () => {
  it("clears delayed blur work on unmount", () => {
    vi.useFakeTimers();
    const view = render(
      <Mentions defaultValue="@" options={[{ value: "a", label: "Alice" }]} />,
    );
    fireEvent.blur(screen.getByRole("combobox"));
    view.unmount();
    expect(() => vi.runAllTimers()).not.toThrow();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancels delayed close when focus returns", () => {
    vi.useFakeTimers();
    render(
      <Mentions defaultValue="@" options={[{ value: "a", label: "Alice" }]} />,
    );
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "@" } });
    fireEvent.blur(input);
    expect(vi.getTimerCount()).toBe(1);
    fireEvent.focus(input);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps immediate option selection deterministic around blur", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(
      <Mentions
        defaultValue=""
        onValueChange={onValueChange}
        options={[{ value: "alice", label: "Alice" }]}
      />,
    );
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "@a" } });
    fireEvent.blur(input);
    fireEvent.mouseDown(screen.getByRole("option", { name: "Alice" }));
    expect(onValueChange).toHaveBeenLastCalledWith("@alice ");
    // A cancelled blur timer must not close a later suggestion session.
    // Counting every global timer also includes React/testing-library work.
    fireEvent.change(input, { target: { value: "@a" } });
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(250));
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();
  });

  it("supports listbox keyboard navigation and consumer-owned search", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Mentions
        trigger="#"
        onSearch={onSearch}
        onValueChange={onValueChange}
        options={[
          { value: "alpha", label: "Alpha" },
          { value: "beta", label: "Beta" },
        ]}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "#b");
    expect(onSearch).toHaveBeenLastCalledWith("b");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#beta ");
  });

  it("filters local suggestions and accepts the active match with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Mentions
        onValueChange={onValueChange}
        options={[
          { value: "alex", label: "Alex Taylor" },
          { value: "sarah", label: "Sarah Williams" },
          { value: "operations", label: "Operations Team" },
        ]}
      />,
    );

    const input = screen.getByRole("combobox");
    await user.type(input, "@sar");
    expect(
      screen.getByRole("option", { name: "Sarah Williams" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Alex Taylor" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Operations Team" }),
    ).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("@sarah ");
  });

  it("does not keep stale local suggestions when no option matches", async () => {
    const user = userEvent.setup();
    render(
      <Mentions
        options={[
          { value: "alex", label: "Alex Taylor" },
          { value: "sarah", label: "Sarah Williams" },
        ]}
      />,
    );

    await user.type(screen.getByRole("combobox"), "@asdasd");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByText("No suggestions")).toBeInTheDocument();
  });

  it("does not expose suggestion activation while disabled", () => {
    render(
      <Mentions
        disabled
        defaultValue="@"
        options={[{ value: "alice", label: "Alice" }]}
      />,
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("Mentions caret and live-option semantics", () => {
  it("replaces the mention before the caret and keeps text after it", () => {
    const onValueChange = vi.fn();
    render(
      <Mentions
        aria-label="Comment"
        onValueChange={onValueChange}
        options={[
          { value: "alice", label: "Alice" },
          { value: "bob", label: "Bob" },
        ]}
      />,
    );
    const input = screen.getByRole("combobox") as HTMLTextAreaElement;
    fireEvent.change(input, {
      target: { value: "Ping @al before @bo", selectionStart: 8 },
    });
    input.setSelectionRange(8, 8);
    fireEvent.select(input);
    fireEvent.mouseDown(screen.getByRole("option", { name: "Alice" }));
    expect(onValueChange).toHaveBeenLastCalledWith("Ping @alice  before @bo");
    expect(input).toHaveValue("Ping @alice  before @bo");
    expect(input.selectionStart).toBe("Ping @alice ".length);
  });

  it("switches the active query when the editing caret moves between mentions", () => {
    const onKeyUp = vi.fn();
    const onMouseUp = vi.fn();
    render(
      <Mentions
        aria-label="Comment"
        options={[
          { value: "alice", label: "Alice" },
          { value: "bob", label: "Bob" },
        ]}
        onKeyUp={onKeyUp}
        onMouseUp={onMouseUp}
      />,
    );
    const input = screen.getByRole("combobox") as HTMLTextAreaElement;
    input.focus(); // React onSelect only fires for a focused editable control.
    fireEvent.change(input, {
      target: { value: "@al then @bo", selectionStart: 3 },
    });
    input.setSelectionRange(3, 3);
    fireEvent.select(input);
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();
    input.setSelectionRange(12, 12);
    // React's onSelect is driven by editable keyboard/mouse selection events;
    // a raw DOM `select` event does not model a caret move in React 19.
    // Count only the callback caused by the explicit navigation event: the
    // focused editor/selection setup above can already dispatch callbacks.
    const keyUpCallsBeforeNavigation = onKeyUp.mock.calls.length;
    fireEvent.keyUp(input, { key: "ArrowRight" });
    expect(screen.getByRole("option", { name: "Bob" })).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Alice" }),
    ).not.toBeInTheDocument();
    expect(onKeyUp).toHaveBeenCalledTimes(keyUpCallsBeforeNavigation + 1);
    expect(onKeyUp).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: "ArrowRight" }),
    );

    // A pointer-placed caret must also update the query and forward the
    // consumer's original handler, without needing a text edit.
    input.setSelectionRange(3, 3);
    const mouseUpCallsBeforeNavigation = onMouseUp.mock.calls.length;
    fireEvent.mouseUp(input);
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Bob" }),
    ).not.toBeInTheDocument();
    expect(onMouseUp).toHaveBeenCalledTimes(mouseUpCallsBeforeNavigation + 1);
  });

  it("does not reference an option that is unmounted while loading", () => {
    render(
      <Mentions
        aria-label="Comment"
        searchPending
        options={[{ value: "alice", label: "Alice" }]}
      />,
    );
    const input = screen.getByRole("combobox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "@al" } });
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("retains a native forwarded textarea ref while tracking selection", () => {
    const ref = { current: null as HTMLTextAreaElement | null };
    render(<Mentions ref={ref} aria-label="Comment" />);
    expect(ref.current).toBe(screen.getByRole("combobox"));
    expect(ref.current?.tagName.toLowerCase()).toBe("textarea");
  });
});

describe("RTL and asynchronous suggestions", () => {
  it("carries explicit textarea direction into the sibling suggestion popup", () => {
    render(<Mentions dir="rtl" options={[{ value: "alex", label: "Alex" }]} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "@a" } });
    expect(screen.getByRole("listbox")).toHaveAttribute("dir", "rtl");
  });

  it("excludes disabled suggestions from keyboard acceptance", () => {
    const onValueChange = vi.fn();
    render(
      <Mentions
        onValueChange={onValueChange}
        options={[
          { value: "blocked", label: "Unavailable", disabled: true },
          { value: "allowed", label: "Allowed" },
        ]}
      />,
    );
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "@" } });
    expect(screen.getByRole("option", { name: "Unavailable" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("@allowed ");
  });
});
