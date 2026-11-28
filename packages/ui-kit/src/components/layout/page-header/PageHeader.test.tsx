import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("does not materialize empty title boundary regions", () => {
    const { container } = render(<PageHeader title="Customers" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Customers" }),
    ).toHaveProperty("tagName", "H1");
    expect(
      container.querySelector('[data-pm-extension-point="title.before"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="title.after"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-pm-extension-point="actions"]'),
    ).toBeNull();
  });

  it("renders structured owner actions as semantic Buttons", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { container } = render(
      <PageHeader
        title="Customers"
        actions={[{ key: "create", label: "Create" }]}
        onAction={onAction}
      />,
    );

    const button = screen.getByRole("button", { name: "Create" });
    expect(button).toHaveAttribute("data-pm-extension-surface", "action");
    expect(button).toHaveAttribute("data-pm-extension-key", "create");
    expect(
      container.querySelector('[data-pm-extension-point="actions"]'),
    ).not.toBeNull();

    await user.click(button);
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "create" }),
      expect.any(Object),
    );
  });

  it("qualifies structured action identity beneath a semantic page header owner", () => {
    render(
      <PageHeader
        extension="customers.header"
        title="Customers"
        actions={[{ key: "create", label: "Create" }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Create" })).toHaveAttribute(
      "data-pm-extension-key",
      "customers.header.create",
    );
  });

  it("keeps actionContent as an explicit escape hatch for complex controls", () => {
    render(
      <PageHeader
        title="Customers"
        actionContent={<button type="button">More</button>}
      />,
    );
    expect(screen.getByRole("button", { name: "More" })).toBeInTheDocument();
  });
});
