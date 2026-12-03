import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UiNavigationProvider } from "../../../navigation";
import { TooltipProvider } from "../../ui/tooltip";
import { NavMenu, NavMenuItem } from "./NavMenu";

describe("NavMenu", () => {
  it("preserves composed children when the items prop is omitted", () => {
    render(
      <NavMenu>
        <NavMenuItem label="Overview" />
        <NavMenuItem label="Customers" />
      </NavMenu>,
    );

    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Customers")).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("renders data-driven action items as native buttons", () => {
    render(
      <NavMenu
        items={[
          { id: "overview", label: "Overview" },
          { id: "customers", label: "Customers" },
        ]}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Overview" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Customers" }),
    ).toBeInTheDocument();
  });

  it("renders href leaves as native links", () => {
    render(
      <NavMenu
        items={[
          { id: "overview", label: "Overview", href: "/overview" },
          { id: "docs", label: "Docs", href: "/docs", target: "_blank" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "href",
      "/overview",
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "target",
      "_blank",
    );
  });

  it("upgrades same-origin plain link activation through the host navigator", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    const onItemSelect = vi.fn();

    render(
      <UiNavigationProvider navigate={navigate}>
        <NavMenu
          items={[
            {
              id: "customers",
              label: "Customers",
              href: "/customers?active=1",
            },
          ]}
          onItemSelect={onItemSelect}
        />
      </UiNavigationProvider>,
    );

    await user.click(screen.getByRole("link", { name: "Customers" }));
    expect(onItemSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "customers" }),
    );
    expect(navigate).toHaveBeenCalledWith("/customers?active=1");
  });

  it("does not upgrade native downloads or same-document anchors through the host", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    const onItemSelect = vi.fn();
    render(
      <UiNavigationProvider navigate={navigate}>
        <NavMenu
          items={[
            {
              id: "download",
              label: "Download CSV",
              href: "/exports/users.csv",
              download: "users.csv",
            },
            { id: "fragment", label: "Jump to history", href: "#history" },
          ]}
          onItemSelect={onItemSelect}
        />
        <NavMenuItem
          label="Composed download"
          href="/exports/users.csv"
          download="users.csv"
        />
        <NavMenuItem label="Composed fragment" href="#history" />
      </UiNavigationProvider>,
    );
    for (const name of [
      "Download CSV",
      "Jump to history",
      "Composed download",
      "Composed fragment",
    ]) {
      await user.click(screen.getByRole("link", { name }));
    }
    expect(navigate).not.toHaveBeenCalled();
    expect(onItemSelect).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("link", { name: "Download CSV" })).toHaveAttribute(
      "download",
      "users.csv",
    );
  });

  it("supports recursive hierarchy in the props-first item model", async () => {
    const user = userEvent.setup();
    const onLeafClick = vi.fn();

    render(
      <NavMenu
        items={[
          {
            id: "projects",
            label: "Projects",
            defaultOpen: true,
            children: [
              {
                id: "projects/active",
                label: "Active",
                children: [
                  {
                    id: "projects/active/tasks",
                    label: "Tasks",
                    onClick: onLeafClick,
                  },
                ],
              },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    const active = screen.getByRole("button", { name: "Active" });
    expect(active).toHaveAttribute("aria-expanded", "false");
    await user.click(active);
    expect(active).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Tasks" }));
    expect(onLeafClick).toHaveBeenCalledTimes(1);
  });

  it("forwards controlled disclosure state through the props-first item model", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <NavMenu
        items={[
          {
            id: "settings",
            label: "Settings",
            open: false,
            onOpenChange,
            children: [{ id: "users", label: "Users", href: "/users" }],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Settings" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("uses a disclosure button and makes closed descendants inert", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <NavMenuItem label="Settings" collapsible>
        <NavMenuItem label="Users" href="/users" />
      </NavMenuItem>,
    );

    const trigger = screen.getByRole("button", { name: "Settings" });
    const wrapper = container.querySelector(".pm-nav-subwrapper");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(wrapper).toHaveAttribute("inert");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(wrapper).not.toHaveAttribute("inert");
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
  });

  it("forwards semantic item attributes and preparation handlers in data-driven mode", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();

    render(
      <NavMenu
        items={[
          {
            id: "customers",
            label: "Customers",
            href: "/customers",
            itemProps: {
              "aria-busy": true,
              "data-pm-extension-owner-anchor": "customers",
              onFocus,
              onPointerEnter,
            },
          },
        ]}
      />,
    );

    const item = screen.getByRole("link", { name: "Customers" }).closest("li");
    expect(item).toHaveAttribute("aria-busy", "true");
    expect(item).toHaveAttribute("data-pm-extension-owner-anchor", "customers");

    await user.hover(screen.getByRole("link", { name: "Customers" }));
    await user.tab();
    expect(onPointerEnter).toHaveBeenCalled();
    expect(onFocus).toHaveBeenCalled();
  });

  it("supports item-local actions in the data-driven model", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<NavMenu items={[{ id: "refresh", label: "Refresh", onClick }]} />);

    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("uses label initials as the visible icon-mode fallback", () => {
    const { container, rerender } = render(
      <TooltipProvider>
        <NavMenu
          display="icon"
          items={[
            { id: "manage-account", label: "Manage account", onClick: vi.fn() },
            { id: "account", label: "Account", onClick: vi.fn() },
          ]}
        />
      </TooltipProvider>,
    );

    const fallbackIcons = Array.from(
      container.querySelectorAll('[data-fallback="initials"]'),
    );
    expect(fallbackIcons.map((node) => node.textContent)).toEqual(["MA", "AC"]);
    expect(
      screen.getByRole("button", { name: "Manage account" }),
    ).toHaveAttribute("data-icon-fallback", "initials");

    rerender(
      <TooltipProvider>
        <NavMenu
          display="full"
          items={[
            { id: "manage-account", label: "Manage account", onClick: vi.fn() },
          ]}
        />
      </TooltipProvider>,
    );

    expect(
      container.querySelector('[data-fallback="initials"]'),
    ).not.toBeInTheDocument();
  });

  it("keeps icon presentation while hierarchy parents open an anchored flyout", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TooltipProvider>
        <NavMenu
          display="icon"
          items={[
            {
              id: "settings",
              label: "Settings",
              icon: <span data-testid="settings-icon" />,
              children: [
                { id: "users", label: "Users", href: "/users" },
                {
                  id: "advanced",
                  label: "Advanced",
                  children: [
                    { id: "audit", label: "Audit log", href: "/audit" },
                  ],
                },
              ],
            },
          ]}
        />
      </TooltipProvider>,
    );

    expect(
      container.querySelector('[data-slot="nav-menu-container"]'),
    ).toHaveAttribute("data-display", "icon");

    const trigger = screen.getByRole("button", { name: "Settings" });

    await user.hover(trigger);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Settings");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      container.querySelector('[data-slot="nav-menu-container"]'),
    ).toHaveAttribute("data-display", "icon");
    expect(
      screen.getByRole("navigation", { name: "Settings" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();

    const advanced = screen.getByRole("button", { name: "Advanced" });
    expect(advanced).toHaveAttribute("aria-expanded", "false");
    await user.click(advanced);
    expect(advanced).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Audit log" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("navigation", { name: "Settings" }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("treats an explicitly empty items array as data-driven mode", () => {
    render(
      <NavMenu items={[]}>
        <NavMenuItem label="Should not render" />
      </NavMenu>,
    );

    expect(screen.queryByText("Should not render")).not.toBeInTheDocument();
  });

  it("keeps a numeric zero badge visible and preserves its disclosure meaning", () => {
    const { container } = render(
      <NavMenu
        items={[
          { id: "inbox", label: "Inbox", badge: 0, onClick: vi.fn() },
          {
            id: "teams",
            label: "Teams",
            badge: 0,
            children: [{ id: "members", label: "Members", href: "/members" }],
          },
        ]}
      />,
    );
    expect(screen.getAllByText("0")).toHaveLength(2);
    expect(screen.getByRole("button", { name: /Teams/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(container.querySelectorAll(".pm-nav-item-arrow")).toHaveLength(0);
  });

  it("has separately selectable main and footer actions", async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    const onFooterItemSelect = vi.fn();
    render(
      <NavMenu
        items={[{ id: "overview", label: "Overview", onClick: vi.fn() }]}
        footerItems={[{ id: "help", label: "Help", onClick: vi.fn() }]}
        onItemSelect={onItemSelect}
        onFooterItemSelect={onFooterItemSelect}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Overview" }));
    await user.click(screen.getByRole("button", { name: "Help" }));
    expect(onItemSelect).toHaveBeenCalledTimes(1);
    expect(onFooterItemSelect).toHaveBeenCalledTimes(1);
    expect(onFooterItemSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "help" }),
    );
    expect(
      screen.getByRole("button", { name: "Help" }).closest("ul"),
    ).toHaveAttribute("data-slot", "nav-menu-footer");
  });

  it("keeps disabled links out of navigation and the normal tab order", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <UiNavigationProvider navigate={navigate}>
        <NavMenu
          items={[
            {
              id: "disabled",
              label: "Disabled",
              href: "/disabled",
              disabled: true,
            },
            {
              id: "enabled",
              label: "Enabled",
              href: "/enabled",
              isActive: true,
            },
          ]}
        />
      </UiNavigationProvider>,
    );
    const disabledLink = screen.getByText("Disabled").closest("a");
    expect(disabledLink).toHaveAttribute("aria-disabled", "true");
    expect(disabledLink).toHaveAttribute("tabindex", "-1");
    expect(disabledLink).not.toHaveAttribute("href");
    expect(screen.getByRole("link", { name: "Enabled" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.tab();
    expect(screen.getByRole("link", { name: "Enabled" })).toHaveFocus();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("opens a full-mode nested group with Enter and makes descendants reachable", async () => {
    const user = userEvent.setup();
    render(
      <NavMenu
        items={[
          {
            id: "projects",
            label: "Projects",
            children: [{ id: "tasks", label: "Tasks", href: "/tasks" }],
          },
        ]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Projects" });
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(screen.getByRole("link", { name: "Tasks" })).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
