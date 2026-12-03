import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { List } from "./List";

describe("List", () => {
  it("renders props-first rows with native destinations", () => {
    render(
      <List
        items={[
          {
            id: "docs",
            title: "Documents",
            description: "Document management",
            href: "/documents",
          },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: /Documents/i })).toHaveAttribute(
      "href",
      "/documents",
    );
  });

  it("uses a native button primary area when rows are selectable", () => {
    const onItemSelect = vi.fn();
    render(
      <List
        items={[{ id: "customers", title: "Customers" }]}
        onItemSelect={onItemSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Customers" }));
    expect(onItemSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect.mock.calls[0][0].id).toBe("customers");
  });

  it("keeps structured actions separate from the primary row control", () => {
    const onAction = vi.fn();
    render(
      <List
        items={[
          {
            id: "plugin",
            title: "Plugin",
            actions: [{ key: "open", label: "Open" }],
          },
        ]}
        onAction={onAction}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
  it("renders numeric-zero title metadata and supporting content", () => {
    render(
      <List
        items={[
          {
            id: "zero",
            title: 0,
            leading: 0,
            description: 0,
            metadata: 0,
            trailing: 0,
          },
        ]}
      />,
    );
    expect(screen.getAllByText("0")).toHaveLength(5);
  });

  it("does not activate disabled native destinations or structured actions", () => {
    const onItemSelect = vi.fn();
    const onAction = vi.fn();
    render(
      <List
        items={[
          {
            id: "locked",
            title: "Locked",
            href: "/locked",
            disabled: true,
            actions: [{ key: "open", label: "Open" }],
          },
        ]}
        onItemSelect={onItemSelect}
        onAction={onAction}
      />,
    );
    const link = screen.getByText("Locked").closest("a") as HTMLAnchorElement;
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("href");
    fireEvent.click(link);
    expect(onItemSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Open" })).toBeDisabled();
    expect(onAction).not.toHaveBeenCalled();
  });
});
