import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UiNavigationProvider } from "../../../navigation";
import { Breadcrumb } from "./Breadcrumb";

describe("Breadcrumb Component", () => {
  it("renders breadcrumb items, a root icon, and separators correctly", () => {
    const items = [
      { label: "Home", href: "/" },
      { label: "Docs", href: "/docs" },
      { label: "Breadcrumb", isCurrent: true },
    ];
    const { container } = render(<Breadcrumb items={items} />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByText("Docs")).toBeInTheDocument();
    expect(screen.getByText("Breadcrumb")).toBeInTheDocument();
    expect(
      screen.getByText("Breadcrumb").closest(".pm-breadcrumb-page"),
    ).toHaveAttribute("aria-current", "page");
    expect(container.querySelector(".pm-breadcrumb-home-icon")).toBeTruthy();
  });

  it("preserves native fragment links while upgrading ordinary same-origin links", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <UiNavigationProvider navigate={navigate}>
        <Breadcrumb
          items={[
            { label: "On this page", href: "#details" },
            { label: "Reports", href: "/reports?year=2026" },
            { label: "Current", isCurrent: true },
          ]}
        />
      </UiNavigationProvider>,
    );
    await user.click(screen.getByRole("link", { name: "On this page" }));
    expect(navigate).not.toHaveBeenCalled();
    await user.click(screen.getByRole("link", { name: "Reports" }));
    expect(navigate).toHaveBeenCalledWith("/reports?year=2026");
  });

  it("keeps short paths intrinsic and restores deep-path overflow when ancestors are added", () => {
    const short = [
      { label: "Developer MCP", href: "/" },
      { label: "Overview", isCurrent: true },
    ];
    const { rerender } = render(<Breadcrumb items={short} />);
    expect(screen.getByRole("navigation")).toHaveAttribute(
      "data-breadcrumb-short",
    );
    expect(
      screen.getByRole("link", { name: "Developer MCP" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(
      <Breadcrumb
        items={[short[0], { label: "Tools", href: "/tools" }, short[1]]}
      />,
    );
    expect(screen.getByRole("navigation")).not.toHaveAttribute(
      "data-breadcrumb-short",
    );
  });

  it("renders custom separator", () => {
    const items = [
      { label: "Home", href: "/" },
      { label: "Docs", isCurrent: true },
    ];
    render(
      <Breadcrumb
        items={items}
        separator={<span data-testid="custom-separator">{">"}</span>}
      />,
    );

    expect(screen.getByTestId("custom-separator")).toBeInTheDocument();
  });

  it("renders an explicitly collapsed breadcrumb marker", () => {
    const items = [
      { label: "More", isEllipsis: true },
      { label: "Current", isCurrent: true },
    ];
    render(<Breadcrumb items={items} />);

    expect(
      screen.getByLabelText("Collapsed breadcrumb levels"),
    ).toBeInTheDocument();
  });

  it("keeps the immediate parent separate from older responsive ancestors", () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Customers", href: "/customers" },
          { label: "Acme Logistics", href: "/customers/acme" },
          { label: "Documents", href: "/customers/acme/documents" },
          { label: "Contract 2026", isCurrent: true },
        ]}
      />,
    );

    expect(
      container.querySelector('[data-breadcrumb-position="parent"]'),
    ).toHaveTextContent("Documents");
    expect(
      container.querySelectorAll('[data-breadcrumb-position="middle"]'),
    ).toHaveLength(2);
    expect(
      container.querySelector(".pm-breadcrumb-responsive-overflow-medium"),
    ).toBeTruthy();
    expect(
      container.querySelector(".pm-breadcrumb-responsive-overflow-narrow"),
    ).toBeTruthy();
  });

  it("keeps the compact root as a dedicated icon control rather than truncating its label", () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Customers", href: "/customers" },
          { label: "Current", isCurrent: true },
        ]}
      />,
    );

    const root = container.querySelector('[data-breadcrumb-position="first"]');
    expect(root).toBeTruthy();
    expect(root?.querySelector(".pm-breadcrumb-root-link")).toBeTruthy();
    expect(root?.querySelector(".pm-breadcrumb-root-label")).toHaveTextContent(
      "Home",
    );
    expect(root?.querySelector(".pm-breadcrumb-home-icon")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  });

  it("opens omitted ancestors from the responsive ellipsis menu", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Customers", href: "/customers" },
          { label: "Acme Logistics", href: "/customers/acme" },
          { label: "Documents", href: "/customers/acme/documents" },
          { label: "Contract 2026", isCurrent: true },
        ]}
      />,
    );

    const mediumTrigger = container.querySelector<HTMLButtonElement>(
      ".pm-breadcrumb-responsive-overflow-medium .pm-breadcrumb-overflow-trigger",
    );
    expect(mediumTrigger).toBeTruthy();
    await user.click(mediumTrigger!);

    expect(
      screen.getByRole("menuitem", { name: "Customers" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Acme Logistics" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Documents" }),
    ).not.toBeInTheDocument();
  });
});
