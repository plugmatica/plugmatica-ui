import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
  it("clears uncontrolled input using a real React change event and retains focus", async () => {
    const user = userEvent.setup();
    const events: Array<{ value: string; real: boolean; methods: boolean }> =
      [];
    const ref = React.createRef<HTMLInputElement>();
    render(
      <SearchInput
        ref={ref}
        aria-label="Find settings"
        defaultValue="audit"
        onChange={(event) => {
          events.push({
            value: event.currentTarget.value,
            real:
              event.currentTarget === ref.current &&
              event.nativeEvent instanceof Event,
            methods:
              typeof event.preventDefault === "function" &&
              typeof event.stopPropagation === "function",
          });
        }}
      />,
    );
    const input = screen.getByRole("searchbox", { name: "Find settings" });
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(events).toEqual([{ value: "", real: true, methods: true }]);
  });

  it("notifies a controlled parent of the clear action", async () => {
    const user = userEvent.setup();
    const changes = vi.fn();
    const App = () => {
      const [value, setValue] = React.useState("login");
      return (
        <SearchInput
          aria-label="Audit events"
          value={value}
          onChange={(event) => {
            changes(event.currentTarget.value);
            setValue(event.currentTarget.value);
          }}
        />
      );
    };
    render(<App />);
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(screen.getByRole("searchbox", { name: "Audit events" })).toHaveValue(
      "",
    );
    expect(changes).toHaveBeenCalledWith("");
  });

  it("never clears a read-only or disabled field", () => {
    const { rerender } = render(
      <SearchInput aria-label="Read-only" readOnly defaultValue="fixed" />,
    );
    expect(screen.getByRole("button", { name: /clear/i })).toBeDisabled();
    rerender(
      <SearchInput aria-label="Disabled" disabled defaultValue="fixed" />,
    );
    expect(screen.getByRole("button", { name: /clear/i })).toBeDisabled();
  });
});
