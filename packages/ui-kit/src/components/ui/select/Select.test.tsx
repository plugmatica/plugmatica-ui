import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select, SelectTrigger } from "./Select";

describe("Select", () => {
  it("applies the public size contract to the trigger", () => {
    render(
      <Select>
        <SelectTrigger size="lg" placeholder="Choose a value" />
      </Select>,
    );

    expect(screen.getByRole("combobox")).toHaveAttribute("data-size", "lg");
  });

  it("uses the same Select component for local searchable options", () => {
    render(
      <Select
        searchable
        options={[
          { value: "alpha", label: "Alpha" },
          { value: "beta", label: "Beta" },
        ]}
        searchPlaceholder="Find option"
      />,
    );

    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByPlaceholderText("Find option")).toHaveFocus();
    fireEvent.change(screen.getByPlaceholderText("Find option"), {
      target: { value: "bet" },
    });

    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });

  it("forwards explicit RTL direction to the searchable popup", () => {
    render(
      <Select
        searchable
        dir="rtl"
        options={[{ value: "alpha", label: "Alpha" }]}
        searchPlaceholder="Find option"
      />,
    );
    const trigger = screen.getByRole("combobox");
    expect(trigger).toHaveAttribute("dir", "rtl");
    fireEvent.click(trigger);
    expect(
      screen
        .getByPlaceholderText("Find option")
        .closest(".pm-select-search-content"),
    ).toHaveAttribute("dir", "rtl");
  });

  it("hands searchable filtering to the caller when search is controlled", () => {
    const onSearchValueChange = vi.fn();
    render(
      <Select
        searchable
        options={[{ value: "alpha", label: "Alpha" }]}
        searchValue=""
        onSearchValueChange={onSearchValueChange}
        searchPlaceholder="Find remote option"
      />,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.change(screen.getByPlaceholderText("Find remote option"), {
      target: { value: "north" },
    });

    expect(onSearchValueChange).toHaveBeenCalledWith("north");
  });
  it("waits for the configured minimum search length before showing results", () => {
    render(
      <Select
        searchable
        minSearchLength={2}
        options={[
          { value: "alpha", label: "Alpha" },
          { value: "beta", label: "Beta" },
        ]}
        searchPlaceholder="Find option"
      />,
    );

    fireEvent.click(screen.getByRole("combobox"));
    expect(
      screen.getByText("Type at least 2 characters to search."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Find option"), {
      target: { value: "al" },
    });

    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });
  it("links an expanded searchable trigger to the active results list", () => {
    render(
      <Select
        searchable
        options={[{ value: "alpha", label: "Alpha" }]}
        searchPlaceholder="Search options"
        aria-label="Option"
      />,
    );
    const trigger = screen.getByRole("combobox");
    expect(trigger).not.toHaveAttribute("aria-controls");
    fireEvent.click(trigger);
    const listId = trigger.getAttribute("aria-controls");
    expect(listId).toBeTruthy();
    expect(document.getElementById(listId!)).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("does not submit disabled searchable values from its hidden native input", () => {
    const { rerender, container } = render(
      <form>
        <Select
          searchable
          name="customer"
          defaultValue="alpha"
          disabled
          options={[{ value: "alpha", label: "Alpha" }]}
          aria-label="Customer"
        />
      </form>,
    );
    const form = container.querySelector("form")!;
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(new FormData(form).has("customer")).toBe(false);
    rerender(
      <form>
        <Select
          searchable
          name="customer"
          defaultValue="alpha"
          options={[{ value: "alpha", label: "Alpha" }]}
          aria-label="Customer"
        />
      </form>,
    );
    expect(new FormData(form).get("customer")).toBe("alpha");
  });

  it("also honours triggerProps.disabled for searchable native form submission", () => {
    const { container } = render(
      <form>
        <Select
          searchable
          name="customer"
          value="beta"
          triggerProps={{ disabled: true }}
          options={[{ value: "beta", label: "Beta" }]}
          aria-label="Customer"
        />
      </form>,
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(new FormData(container.querySelector("form")!).has("customer")).toBe(
      false,
    );
  });

  it("preserves caller naming, invalid state and help relationships in searchable mode", () => {
    render(
      <Select
        searchable
        options={[{ value: "one", label: "One" }]}
        triggerProps={{
          id: "select-field",
          className: "consumer",
          "aria-invalid": true,
        }}
        aria-labelledby="select-label"
        aria-describedby="select-help"
      />,
    );
    const trigger = screen.getByRole("combobox");
    expect(trigger).toHaveAttribute("id", "select-field");
    expect(trigger).toHaveAttribute("aria-labelledby", "select-label");
    expect(trigger).toHaveAttribute("aria-describedby", "select-help");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass("consumer");
  });

  it("retains a selected remote option label when a search page is replaced", () => {
    const { rerender } = render(
      <Select
        searchable
        options={[{ value: "beta", label: "Beta Industries" }]}
        value="beta"
        aria-label="Customer"
      />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("Beta Industries");
    rerender(
      <Select
        searchable
        options={[
          { value: "beta", label: "Beta Industries" },
          { value: "gamma", label: "Gamma" },
        ]}
        value="beta"
        aria-label="Customer"
        searchValue="gamma"
        onSearchValueChange={() => {}}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("Beta Industries");
  });

  it("supports the owner-managed load-more action and its loading disabled state", () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <Select
        searchable
        options={[{ value: "alpha", label: "Alpha" }]}
        hasMore
        onLoadMore={onLoadMore}
        loadMoreLabel="Next results"
        aria-label="Customer"
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("button", { name: "Next results" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(
      <Select
        searchable
        options={[{ value: "alpha", label: "Alpha" }]}
        hasMore
        onLoadMore={onLoadMore}
        loadingMore
        loadMoreLabel="Next results"
        aria-label="Customer"
      />,
    );
    expect(screen.getByRole("button", { name: "Next results" })).toBeDisabled();
  });
});

describe("Lightweight searchable Select options", () => {
  it("uses option rows rather than Buttons and retains keyboard selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Select
        searchable
        onValueChange={onChange}
        searchPlaceholder="Find customer"
        options={[
          { value: "locked", label: "Locked", disabled: true },
          {
            value: "active",
            label: "Active customer",
            description: "Manufacturing",
          },
        ]}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    const option = await screen.findByRole("option", {
      name: /Active customer/,
    });
    expect(option.tagName).toBe("DIV");
    expect(option).not.toHaveClass("pm-btn", "pm-command-item");
    expect(option.querySelector("button")).toBeNull();
    expect(screen.getByRole("option", { name: "Locked" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await waitFor(() =>
      expect(option).toHaveAttribute("aria-selected", "true"),
    );
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("active");
    expect(screen.getByRole("combobox")).toHaveTextContent("Active customer");
  });
});
