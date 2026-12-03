import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BasicDemo from "./demo/basic";
import CompactDemo from "./demo/compact";
import VariantDemo from "./demo/variants";

describe("EmptyState documentation demos", () => {
  it("basic starts with a real empty filtered list and clears through the action", () => {
    const { container } = render(<BasicDemo />);
    expect(
      screen.getByRole("checkbox", { name: "Archived items only" }),
    ).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("0 items match");
    expect(screen.getByText("No archived items")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(
      screen.getByRole("checkbox", { name: "Archived items only" }),
    ).not.toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("2 items match");
    expect(screen.getByText("Design review")).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="empty-state"]'),
    ).not.toBeInTheDocument();
  });

  it("basic toggles the owning filter back to an empty result", () => {
    render(<BasicDemo />);
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Archived items only" }),
    );
    expect(screen.getByText("Meeting notes")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Archived items only" }),
    );
    expect(screen.getByText("No archived items")).toBeInTheDocument();
  });

  it("compact demonstrates sm without icon or actions", () => {
    const { container } = render(<CompactDemo />);
    expect(
      container.querySelector('[data-slot="empty-state"]'),
    ).toHaveAttribute("data-size", "sm");
    expect(
      container.querySelector('[data-slot="empty-state-actions"]'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="empty-state-icon"]'),
    ).not.toBeInTheDocument();
  });

  it("variant example adds a local integration and resets to the empty state", () => {
    render(<VariantDemo />);
    const integration = screen.getByRole("region", {
      name: "Integration empty state",
    });
    expect(
      within(integration).getByText("No integrations configured"),
    ).toBeInTheDocument();
    fireEvent.click(
      within(integration).getByRole("button", {
        name: "Add sample integration",
      }),
    );
    expect(within(integration).getByRole("status")).toHaveTextContent(
      "No external connection was made",
    );
    expect(
      within(integration).queryByText("No integrations configured"),
    ).not.toBeInTheDocument();
    fireEvent.click(
      within(integration).getByRole("button", { name: "Reset example" }),
    );
    expect(
      within(integration).getByText("No integrations configured"),
    ).toBeInTheDocument();
  });

  it("variant example keeps three ordered actions and displays their distinct outcomes", () => {
    render(<VariantDemo />);
    const inbox = screen.getByRole("region", { name: "Ordered inbox actions" });
    expect(
      within(inbox)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["View history", "Refresh", "Show help"]);
    fireEvent.click(
      within(inbox).getByRole("button", { name: "View history" }),
    );
    expect(within(inbox).getByRole("status")).toHaveTextContent(
      "No earlier items",
    );
    fireEvent.click(within(inbox).getByRole("button", { name: "Refresh" }));
    expect(within(inbox).getByRole("status")).toHaveTextContent("no new items");
    fireEvent.click(within(inbox).getByRole("button", { name: "Show help" }));
    expect(within(inbox).getByRole("status")).toHaveTextContent(
      "need attention",
    );
  });
});
