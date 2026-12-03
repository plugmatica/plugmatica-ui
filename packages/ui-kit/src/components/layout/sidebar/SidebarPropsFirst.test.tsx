import { SidebarInset } from "../../../index";
import { SidebarTrigger } from "../../../index";

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "../../ui/tooltip";
import { SidebarAction, SidebarUser } from "./SidebarFooterItems";
import { SidebarProvider } from "./SidebarProvider";
import { Sidebar } from "./SidebarRoot";
import { SidebarFooter } from "./SidebarSections";

function renderSidebar(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

describe("Sidebar Props-First API", () => {
  it("supports bounded embedded shells and keeps explicit consumer style overrides", () => {
    const { container, rerender } = render(
      <SidebarProvider height={400}>
        <SidebarInset>Workspace</SidebarInset>
      </SidebarProvider>,
    );
    const wrapper = container.querySelector('[data-slot="sidebar-wrapper"]');
    expect(wrapper).toHaveStyle({ height: "400px" });
    expect(wrapper).toHaveAttribute("data-bounded");
    rerender(
      <SidebarProvider height={400} style={{ height: "320px" }}>
        <SidebarInset>Workspace</SidebarInset>
      </SidebarProvider>,
    );
    expect(wrapper).toHaveStyle({ height: "320px" });
    rerender(
      <SidebarProvider>
        <SidebarInset>Workspace</SidebarInset>
      </SidebarProvider>,
    );
    expect(wrapper).not.toHaveAttribute("data-bounded");
    expect((wrapper as HTMLElement).style.height).toBe("");
  });

  it("renders header from props", () => {
    renderSidebar(
      <SidebarProvider>
        <Sidebar
          header={{
            label: "Test App",
            icon: <span data-testid="brand-icon" />,
          }}
        />
      </SidebarProvider>,
    );

    expect(screen.getByText("Test App")).toBeInTheDocument();
    expect(screen.getByTestId("brand-icon")).toBeInTheDocument();
    expect(
      screen.getByText("Test App").closest('[data-sidebar="header"]'),
    ).toHaveAttribute("data-has-icon", "true");
  });

  it("marks label-only headers so collapsed rail mode can remove empty space", () => {
    renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar
          collapsible="icon"
          header={{ label: "Behavior: icon" }}
          items={[{ label: "Home", icon: <span data-testid="home-icon" /> }]}
        />
      </SidebarProvider>,
    );

    const header = screen
      .getByText("Behavior: icon")
      .closest('[data-sidebar="header"]');
    expect(header).toHaveAttribute("data-has-icon", "false");
    expect(header?.closest('[data-slot="sidebar"]')).toHaveAttribute(
      "data-state",
      "collapsed",
    );
  });

  it("renders navigation groups from props", () => {
    const groups = [
      {
        type: "group" as const,
        label: "Main",
        items: [
          {
            label: "Dashboard",
            url: "/dashboard",
            icon: <span data-testid="dashboard-icon" />,
          },
          { label: "Settings", url: "/settings" },
        ],
      },
    ];

    renderSidebar(
      <SidebarProvider>
        <Sidebar items={groups} />
      </SidebarProvider>,
    );

    expect(screen.getByText("Main")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-icon")).toBeInTheDocument();
  });

  it("renders flat navigation items from props", () => {
    const items = [
      { label: "Item 1", url: "/item1" },
      { label: "Item 2", url: "/item2" },
    ];

    renderSidebar(
      <SidebarProvider>
        <Sidebar items={items} />
      </SidebarProvider>,
    );

    expect(screen.getByText("Item 1")).toBeInTheDocument();
    expect(screen.getByText("Item 2")).toBeInTheDocument();
  });

  it("renders a first-class navigation config through SidebarMenu", () => {
    const onItemSelect = vi.fn();
    const { container } = renderSidebar(
      <SidebarProvider>
        <Sidebar
          navigation={{
            ariaLabel: "Customer navigation",
            extension: "shell.navigation",
            items: [
              {
                id: "customers",
                label: "Customers",
                href: "/customers",
              },
            ],
            onItemSelect,
          }}
        />
      </SidebarProvider>,
    );

    expect(
      screen.getByRole("navigation", { name: "Customer navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Customers" })).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="sidebar-menu"]'),
    ).toHaveAttribute("data-pm-extension-key", "shell.navigation");
  });

  it("renders group action from props", () => {
    const onActionClick = vi.fn();
    const groups = [
      {
        type: "group" as const,
        label: "Main",
        action: {
          label: "Add item",
          icon: <span data-testid="group-action-icon" />,
          onClick: onActionClick,
        },
        items: [{ label: "Item 1" }],
      },
    ];

    renderSidebar(
      <SidebarProvider>
        <Sidebar items={groups} />
      </SidebarProvider>,
    );

    const actionButton = screen
      .getByTestId("group-action-icon")
      .closest("button");
    expect(actionButton).toBeInTheDocument();

    actionButton?.click();
    expect(onActionClick).toHaveBeenCalled();
  });

  it("renders nested navigation items recursively", () => {
    const groups = [
      {
        type: "group" as const,
        label: "Navigation",
        items: [
          {
            label: "Parent",
            items: [{ label: "Child 1" }, { label: "Child 2" }],
          },
        ],
      },
    ];

    renderSidebar(
      <SidebarProvider>
        <Sidebar items={groups} />
      </SidebarProvider>,
    );

    expect(screen.getByText("Parent")).toBeInTheDocument();
    // By default, it might be collapsed, but it should still be in the document
    expect(screen.getByText("Child 1")).toBeInTheDocument();
    expect(screen.getByText("Child 2")).toBeInTheDocument();
  });

  it("keeps the Sidebar rail collapsed while NavMenu opens hierarchy in a flyout", () => {
    const { container } = renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar
          collapsible="icon"
          items={[
            {
              id: "settings",
              label: "Settings",
              icon: <span data-testid="settings-icon" />,
              children: [{ id: "users", label: "Users", href: "/users" }],
            },
          ]}
        />
      </SidebarProvider>,
    );

    const sidebar = container.querySelector('[data-slot="sidebar"]');
    const nav = container.querySelector('[data-slot="nav-menu-container"]');
    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(nav).toHaveAttribute("data-display", "icon");

    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(nav).toHaveAttribute("data-display", "icon");
    expect(
      screen.getByRole("navigation", { name: "Settings" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
  });

  it("renders footer from props", () => {
    renderSidebar(
      <SidebarProvider>
        <Sidebar
          footer={<div data-testid="custom-footer">Footer Content</div>}
        />
      </SidebarProvider>,
    );

    expect(screen.getByTestId("custom-footer")).toBeInTheDocument();
    expect(screen.getByText("Footer Content")).toBeInTheDocument();
  });

  it("renders user profile footer from props", () => {
    const footerConfig = {
      user: {
        name: "Jane Doe",
        email: "jane@example.com",
        avatar: "https://example.com/avatar.jpg",
      },
    };

    const { container } = renderSidebar(
      <SidebarProvider>
        <Sidebar footer={footerConfig} />
      </SidebarProvider>,
    );

    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
    const avatar = container.querySelector('[data-sidebar="user"] img');
    expect(avatar).toHaveAttribute("src", "https://example.com/avatar.jpg");
  });

  it("adapts a props-first footer action to initials in icon rail mode", () => {
    const onClick = vi.fn();
    const { container } = renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar
          collapsible="icon"
          footer={{
            action: {
              label: "Manage account",
              onClick,
            },
          }}
        />
      </SidebarProvider>,
    );

    const action = screen.getByRole("button", { name: "Manage account" });
    expect(action).toHaveAttribute("data-presentation", "icon");
    expect(action).toHaveTextContent("MA");
    expect(action).not.toHaveTextContent("Manage account");
    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
      "data-state",
      "collapsed",
    );

    fireEvent.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("prefers an explicit footer action icon over generated rail initials", () => {
    renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar
          collapsible="icon"
          footer={{
            action: {
              label: "Manage account",
              icon: <span data-testid="account-icon">icon</span>,
            },
          }}
        />
      </SidebarProvider>,
    );

    const action = screen.getByRole("button", { name: "Manage account" });
    expect(screen.getByTestId("account-icon")).toBeInTheDocument();
    expect(action).not.toHaveTextContent("MA");
  });

  it("keeps full footer action labels outside icon rail mode", () => {
    renderSidebar(
      <SidebarProvider>
        <Sidebar
          collapsible="icon"
          footer={{ action: { label: "Manage account" } }}
        />
      </SidebarProvider>,
    );

    const action = screen.getByRole("button", { name: "Manage account" });
    expect(action).toHaveAttribute("data-presentation", "full");
    expect(action).toHaveTextContent("Manage account");
  });

  it("reduces a user footer to avatar initials in icon rail mode", () => {
    const { container } = renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar
          collapsible="icon"
          footer={{
            user: {
              name: "Jane Doe",
              email: "jane@example.com",
            },
          }}
        />
      </SidebarProvider>,
    );

    const user = container.querySelector('[data-sidebar="user"]');
    expect(user).toHaveAttribute("data-presentation", "icon");
    expect(user?.querySelector(".pm-sidebar-user-copy")).toBeNull();
    expect(
      user?.querySelector('[data-slot="avatar-fallback"]'),
    ).toHaveTextContent("JD");
  });

  it("lets composed footer primitives consume the same Sidebar presentation", () => {
    const { container } = renderSidebar(
      <SidebarProvider defaultOpen={false}>
        <Sidebar collapsible="icon">
          <SidebarFooter>
            <SidebarAction label="Manage account" />
            <SidebarUser name="Jane Doe" email="jane@example.com" />
          </SidebarFooter>
        </Sidebar>
      </SidebarProvider>,
    );

    expect(container.querySelector('[data-sidebar="action"]')).toHaveAttribute(
      "data-presentation",
      "icon",
    );
    expect(container.querySelector('[data-sidebar="user"]')).toHaveAttribute(
      "data-presentation",
      "icon",
    );
  });

  it("calls item onClick for leaf items", () => {
    const onClick = vi.fn();

    renderSidebar(
      <SidebarProvider>
        <Sidebar
          items={[
            {
              type: "group",
              label: "Main",
              items: [{ label: "Dashboard", onClick }],
            },
          ]}
        />
      </SidebarProvider>,
    );

    fireEvent.click(screen.getByText("Dashboard"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders url leaf items as native links", () => {
    renderSidebar(
      <SidebarProvider>
        <Sidebar
          items={[
            {
              type: "group",
              label: "Main",
              items: [{ label: "Settings", url: "/settings" }],
            },
          ]}
        />
      </SidebarProvider>,
    );

    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("renders collapsible parents as disclosure buttons instead of links", () => {
    const parentClick = vi.fn();

    renderSidebar(
      <SidebarProvider>
        <Sidebar
          items={[
            {
              type: "group",
              label: "Main",
              items: [
                {
                  label: "Parent",
                  url: "#parent",
                  onClick: parentClick,
                  items: [{ label: "Child" }],
                },
              ],
            },
          ]}
        />
      </SidebarProvider>,
    );

    const parent = screen.getByRole("button", { name: "Parent" });
    expect(parent).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: "Parent" }),
    ).not.toBeInTheDocument();

    fireEvent.click(parent);
    expect(parent).toHaveAttribute("aria-expanded", "true");
    expect(parentClick).not.toHaveBeenCalled();
  });
});
describe("component interaction regressions", () => {
  it("makes the shortcut scope focusable and ignores repeat, other modifiers and editable controls", () => {
    const change = vi.fn();
    const { container, rerender } = render(
      <SidebarProvider onOpenChange={change}>
        <input aria-label="Editable field" />
      </SidebarProvider>,
    );
    const wrapper = container.querySelector<HTMLElement>(
      '[data-slot="sidebar-wrapper"]',
    )!;
    expect(wrapper.tabIndex).toBe(0);
    expect(wrapper).toHaveAttribute("aria-keyshortcuts", "Control+B Meta+B");
    wrapper.focus();
    fireEvent.keyDown(wrapper, { key: "b", ctrlKey: true });
    expect(change).toHaveBeenLastCalledWith(false);
    fireEvent.keyDown(wrapper, { key: "b", ctrlKey: true, repeat: true });
    fireEvent.keyDown(wrapper, { key: "b", ctrlKey: true, shiftKey: true });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Editable field" }), {
      key: "b",
      ctrlKey: true,
    });
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(wrapper, { key: "b", metaKey: true });
    expect(change).toHaveBeenLastCalledWith(true);
    rerender(
      <SidebarProvider keyboardShortcut={false} onOpenChange={change} />,
    );
    expect(wrapper).not.toHaveAttribute("tabindex");
    fireEvent.keyDown(wrapper, { key: "b", ctrlKey: true });
    expect(change).toHaveBeenCalledTimes(2);
  });

  it("updates an uncontrolled sidebar with an observer and scopes shortcuts", async () => {
    const change = vi.fn();
    const { container } = render(
      <>
        <SidebarProvider onOpenChange={change}>
          <Sidebar position="embedded" />
          <SidebarInset>
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
        <SidebarProvider>
          <Sidebar position="embedded" />
          <SidebarInset>
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
      </>,
    );
    const triggers = screen.getAllByRole("button", { name: /toggle sidebar/i });
    await userEvent.click(triggers[0]);
    expect(change).toHaveBeenLastCalledWith(false);
    const roots = container.querySelectorAll(".pm-sidebar-root");
    expect(roots[0]).toHaveAttribute("data-state", "collapsed");
    expect(roots[1]).toHaveAttribute("data-state", "expanded");
    fireEvent.keyDown(triggers[0], { key: "b", ctrlKey: true });
    expect(roots[0]).toHaveAttribute("data-state", "expanded");
    expect(roots[1]).toHaveAttribute("data-state", "expanded");
  });
});
