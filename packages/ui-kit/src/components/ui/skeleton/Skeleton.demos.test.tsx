import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Card from "./demo/card";
import Presets from "./demo/presets";

describe("Skeleton demos", () => {
  it("basic adds/removes rows, respects bounds and reports the count", () => {
    const { container } = render(<Basic />);
    const count = () =>
      container.querySelectorAll('[data-slot="skeleton"]').length;
    expect(count()).toBe(3);
    fireEvent.click(screen.getByRole("button", { name: "Remove row" }));
    expect(count()).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Remove row" }));
    expect(screen.getByRole("button", { name: "Remove row" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Add row" }));
    expect(count()).toBe(2);
    expect(screen.getByRole("status")).toHaveTextContent(
      "2 decorative placeholder rows",
    );
  });

  it("card swaps loading placeholders for real content and clears aria-busy", () => {
    const { container } = render(<Card />);
    const region = screen.getByRole("region", { name: "Profile card preview" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(
      container.querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0);
    fireEvent.click(
      screen.getByRole("button", { name: "Show loaded profile" }),
    );
    expect(region).toHaveAttribute("aria-busy", "false");
    expect(screen.getByText("Alex Chen")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
      0,
    );
    expect(screen.getByRole("status")).toHaveTextContent("ready");
    fireEvent.click(screen.getByRole("button", { name: "Reload preview" }));
    expect(region).toHaveAttribute("aria-busy", "true");
  });

  it("presets show four token shapes and toggle public sizing props", () => {
    const { container } = render(<Presets />);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
      4,
    );
    const avatar = container.querySelector(".pm-skeleton-avatar");
    expect((avatar as HTMLElement).style.width).toBe("");
    fireEvent.click(
      screen.getByRole("button", { name: "Show larger overrides" }),
    );
    expect(avatar).toHaveStyle({ width: "48px", height: "48px" });
    expect(
      screen.getByRole("button", { name: "Restore preset sizes" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(
      screen.getByRole("button", { name: "Restore preset sizes" }),
    );
    expect((avatar as HTMLElement).style.width).toBe("");
  });
});
