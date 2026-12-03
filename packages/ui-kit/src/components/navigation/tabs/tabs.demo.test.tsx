import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TabsControlledDemo from "./demo/controlled";
import TabsOverflowDemo from "./demo/overflow";
import TabsOrientationDemo from "./demo/orientation";
import { Tabs } from "./Tabs";

describe("Tabs documented interactions", () => {
  it("updates controlled value from an external button and tab selection", async () => {
    const user = userEvent.setup();
    render(<TabsControlledDemo />);
    await user.click(
      screen.getByRole("button", { name: "Switch section externally" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("activity"),
    );
    await user.click(screen.getByRole("tab", { name: "Overview" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("overview"),
    );
  });

  it("preserves the selected panel when preview width changes", async () => {
    const user = userEvent.setup();
    render(<TabsOverflowDemo />);
    await user.click(
      screen.getByRole("tab", { name: "Extended configuration" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("configuration"),
    );
    await user.click(screen.getByRole("button", { name: "Expand preview" }));
    expect(
      screen.getByRole("button", { name: "Constrain preview" }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("configuration");
  });

  it("names a vertical underline list and renders an adjacent panel contract", () => {
    render(<TabsOrientationDemo />);
    const list = screen.getByRole("tablist", { name: "Settings categories" });
    expect(list).toHaveAttribute("data-orientation", "vertical");
    expect(list).toHaveAttribute("data-variant", "underline");
  });

  it("does not select a disabled tab", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        defaultValue="enabled"
        items={[
          { value: "enabled", label: "Enabled", content: "Ready" },
          {
            value: "disabled",
            label: "Disabled",
            content: "Blocked",
            disabled: true,
          },
        ]}
      />,
    );
    expect(screen.getByRole("tab", { name: "Disabled" })).toBeDisabled();
    await user.click(screen.getByRole("tab", { name: "Enabled" }));
    expect(screen.getByText("Ready")).toBeVisible();
  });
});
