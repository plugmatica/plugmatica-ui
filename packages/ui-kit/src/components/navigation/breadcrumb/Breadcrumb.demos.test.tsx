import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import BreadcrumbCollapsedDemo from "./demo/collapsed";
import BreadcrumbResponsiveDemo from "./demo/responsive";

// Authored acceptance cases. These require the installed React/Vitest/Radix workspace.
describe("Breadcrumb public documentation demos", () => {
  it("reveals omitted hierarchy via a real button without pretending the manual ellipsis opens a menu", async () => {
    const user = userEvent.setup();
    render(<BreadcrumbCollapsedDemo />);
    const button = screen.getByRole("button", {
      name: "Reveal omitted levels",
    });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByLabelText("Collapsed breadcrumb levels"),
    ).toBeInTheDocument();
    await user.click(button);
    expect(screen.getByRole("link", { name: "Workspace" })).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Collapsed breadcrumb levels"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Collapse levels" }),
    ).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Collapse levels" }));
    expect(
      screen.getByLabelText("Collapsed breadcrumb levels"),
    ).toBeInTheDocument();
  });

  it("switches the constrained host width and gives local feedback for a host-handled route click", async () => {
    const user = userEvent.setup();
    const { container } = render(<BreadcrumbResponsiveDemo />);
    const narrow = screen.getByRole("button", { name: "Narrow (300px)" });
    await user.click(narrow);
    expect(narrow).toHaveAttribute("aria-pressed", "true");
    expect(
      container.querySelector<HTMLDivElement>('div[style*="width"]')?.style
        .width,
    ).toBe("300px");
    await user.click(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Local navigation preview: /",
    );
    expect(screen.getByRole("status")).toHaveTextContent("URL has not changed");
  });
});
