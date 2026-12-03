import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders any number of declared actions in exact DOM order and dispatches stable keys", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { container } = render(
      <EmptyState
        title="Nothing here"
        actions={[
          { key: "create", label: "Create item" },
          { key: "preview", label: "Preview", variant: "outlined" },
          { key: "refresh", label: "Refresh", extension: "records.retry" },
          { key: "audit", label: "Audit trail", variant: "text" },
        ]}
        onAction={onAction}
      />,
    );
    const actions = container.querySelector(
      '[data-slot="empty-state-actions"]',
    );
    expect(actions).not.toBeNull();
    expect(
      within(actions as HTMLElement)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Create item", "Preview", "Refresh", "Audit trail"]);
    expect(screen.getByRole("button", { name: "Preview" })).toHaveAttribute(
      "data-pm-extension-key",
      "preview",
    );
    expect(screen.getByRole("button", { name: "Refresh" })).toHaveAttribute(
      "data-pm-extension-key",
      "records.retry",
    );
    await user.click(screen.getByRole("button", { name: "Audit trail" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "audit" }),
      expect.any(Object),
    );
  });

  it("reorders by array position without changing the action extension identity", () => {
    const { rerender } = render(
      <EmptyState
        actions={[
          { key: "open", label: "Open" },
          { key: "archive", label: "Archive" },
        ]}
      />,
    );
    rerender(
      <EmptyState
        actions={[
          { key: "archive", label: "Archive" },
          { key: "open", label: "Open" },
        ]}
      />,
    );
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["Archive", "Open"]);
    expect(screen.getByRole("button", { name: "Open" })).toHaveAttribute(
      "data-pm-extension-key",
      "open",
    );
    expect(screen.getByRole("button", { name: "Archive" })).toHaveAttribute(
      "data-pm-extension-key",
      "archive",
    );
  });

  it("supports hidden and disabled actions without renumbering visible identities", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <EmptyState
        actions={[
          { key: "first", label: "First" },
          { key: "hidden", label: "Hidden", hidden: true },
          { key: "blocked", label: "Blocked", disabled: true },
          { key: "last", label: "Last" },
        ]}
        onAction={onAction}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Hidden" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Blocked" })).toBeDisabled();
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["First", "Blocked", "Last"]);
    await user.click(screen.getByRole("button", { name: "Last" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0].key).toBe("last");
  });

  it("rejects duplicate identities including hidden ones and missing custom labels", () => {
    expect(() =>
      render(
        <EmptyState
          actions={[
            { key: "refresh", label: "Refresh" },
            { key: "refresh", label: "Refresh later", hidden: true },
          ]}
        />,
      ),
    ).toThrow("EmptyState: duplicate action key 'refresh'.");
    expect(() =>
      render(<EmptyState actions={[{ key: "custom", label: undefined! }]} />),
    ).toThrow("EmptyState: action 'custom' requires a label.");
  });

  it("keeps the legacy two-slot adapter and appends genuine custom controls", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { container } = render(
      <EmptyState
        primaryAction={{ key: "create", label: "Create item" }}
        secondaryAction={{ key: "refresh", label: "Refresh" }}
        onAction={onAction}
        actionContent={<a href="#details">Details</a>}
      />,
    );
    const actions = container.querySelector(
      '[data-slot="empty-state-actions"]',
    );
    expect(actions?.textContent).toBe("Create itemRefreshDetails");
    expect(screen.getByRole("link", { name: "Details" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Create item" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "create" }),
      expect.any(Object),
    );
  });

  it("rejects ambiguous mixed APIs without disallowing the custom-content escape hatch", () => {
    expect(() =>
      render(
        <EmptyState
          actions={[{ key: "create", label: "Create" }]}
          primaryAction={{ key: "other", label: "Other" }}
        />,
      ),
    ).toThrow("EmptyState: actions cannot be combined");
    render(
      <EmptyState
        title="No rows"
        actions={[]}
        actionContent={<a href="#help">Read help</a>}
      />,
    );
    expect(screen.getByRole("link", { name: "Read help" })).toBeInTheDocument();
  });
});

describe("EmptyState content and accessibility edge cases", () => {
  it("renders numeric zero in valid ReactNode slots, including custom actions", () => {
    const { container } = render(
      <EmptyState icon={0} title={0} description={0} actionContent={0} />,
    );
    expect(
      container.querySelector('[data-slot="empty-state-icon"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="empty-state-title"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="empty-state-description"]'),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-slot="empty-state-actions"]'),
    ).toHaveTextContent("0");
  });

  it("does not create empty containers for boolean, null or empty string children", () => {
    const { container } = render(
      <EmptyState
        icon={false}
        title=""
        description={null}
        actionContent={false}
      />,
    );
    expect(
      container.querySelector('[data-slot="empty-state-icon"]'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="empty-state-title"]'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="empty-state-description"]'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="empty-state-actions"]'),
    ).not.toBeInTheDocument();
  });

  it("preserves native attributes, ref, size, variant and the explicit owner accessibility role", () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container } = render(
      <EmptyState
        ref={ref}
        id="empty"
        role="region"
        aria-label="Empty inbox"
        size="lg"
        variant="info"
        className="consumer"
        title="No items"
      />,
    );
    const root = container.querySelector('[data-slot="empty-state"]');
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveAccessibleName("Empty inbox");
    expect(root).toHaveAttribute("data-size", "lg");
    expect(root).toHaveAttribute("data-variant", "info");
    expect(root).toHaveClass("consumer");
    expect(ref.current).toBe(root);
  });
});
