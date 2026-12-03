import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Accordion } from "./Accordion";

describe("Accordion", () => {
  const items = [
    { label: "Item 1", value: "item-1", content: "Content 1" },
    {
      label: "Unavailable",
      value: "disabled",
      content: "Restricted",
      disabled: true,
    },
    { label: "Item 2", value: "item-2", content: "Content 2" },
  ];

  it("renders a collapsible single accordion with Radix disclosure semantics", async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        type="single"
        collapsible
        defaultValue="item-1"
        items={items}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Item 1" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("supports start-positioned chevrons without changing disclosure semantics", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <Accordion
        type="single"
        collapsible
        chevronPosition="start"
        dir="rtl"
        items={items}
      />,
    );
    expect(container.querySelector(".pm-accordion")).toHaveAttribute(
      "data-chevron-position",
      "start",
    );
    const trigger = screen.getByRole("button", { name: "Item 1" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    rerender(<Accordion type="single" collapsible items={items} />);
    expect(container.querySelector(".pm-accordion")).toHaveAttribute(
      "data-chevron-position",
      "end",
    );
  });

  it("keeps disabled headings inert while other items remain keyboard usable", async () => {
    const user = userEvent.setup();
    render(<Accordion type="single" collapsible items={items} />);
    const disabled = screen.getByRole("button", { name: "Unavailable" });
    expect(disabled).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Item 2" }));
    expect(screen.getByRole("button", { name: "Item 2" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(disabled).toHaveAttribute("aria-expanded", "false");
  });

  it("supports multiple controlled sections and reports state changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Accordion
        type="multiple"
        value={["item-1"]}
        onValueChange={onValueChange}
        items={items}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Item 2" }));
    expect(onValueChange).toHaveBeenCalledWith(["item-1", "item-2"]);
    rerender(
      <Accordion
        type="multiple"
        value={["item-1", "item-2"]}
        onValueChange={onValueChange}
        items={items}
      />,
    );
    expect(screen.getByRole("button", { name: "Item 1" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: "Item 2" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
});
