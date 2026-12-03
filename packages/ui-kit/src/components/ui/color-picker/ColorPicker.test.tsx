import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./ColorPicker";

describe("ColorPicker", () => {
  it("updates when a controlled value changes", () => {
    const { rerender } = render(<ColorPicker value="#ff0000" />);
    expect(screen.getByText("#ff0000")).toBeInTheDocument();
    rerender(<ColorPicker value="#00ff00" />);
    expect(screen.getByText("#00ff00")).toBeInTheDocument();
  });

  it("uses human-readable preset labels and emits onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        onValueChange={onValueChange}
        presets={[{ value: "#2563eb", label: "Brand blue" }]}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Choose color/i }));
    const swatch = screen.getByRole("button", { name: "Brand blue" });
    expect(swatch).toBeInTheDocument();
    await user.click(swatch);
    expect(onValueChange).toHaveBeenCalledWith("#2563eb");
  });
});

describe("ColorPicker keyboard and state", () => {
  it("moves focus between named swatches using arrow keys without changing selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        onValueChange={onValueChange}
        presets={[
          { value: "#112233", label: "Deep blue" },
          { value: "#445566", label: "Steel" },
          { value: "#778899", label: "Mist" },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Choose color/i }));
    const first = screen.getByRole("button", { name: "Deep blue" });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Steel" })).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("#445566");
  });
  it("does not expose an open swatch grid after the control becomes disabled", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ColorPicker presets={[{ value: "#112233", label: "Deep blue" }]} />,
    );
    await user.click(screen.getByRole("button", { name: /Choose color/i }));
    expect(
      screen.getByRole("button", { name: "Deep blue" }),
    ).toBeInTheDocument();
    rerender(
      <ColorPicker
        presets={[{ value: "#112233", label: "Deep blue" }]}
        disabled
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Deep blue" }),
    ).not.toBeInTheDocument();
  });
});
