import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PageHeader } from "./PageHeader";

describe("PageHeader accessibility contract", () => {
  it("renders a numeric zero description without inserting an empty action region", () => {
    const { container } = render(<PageHeader title="Quota" description={0} />);
    expect(
      screen.getByRole("heading", { name: "Quota", level: 1 }),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".pm-page-header-description"),
    ).toHaveTextContent("0");
    expect(
      container.querySelector('[data-pm-extension-point="actions"]'),
    ).toBeNull();
  });

  it("does not create a paragraph for an explicitly empty description", () => {
    const { container } = render(<PageHeader title="Quota" description="" />);
    expect(container.querySelector(".pm-page-header-description")).toBeNull();
  });

  it("renders only nonhidden owner actions in semantic order", () => {
    const { container } = render(
      <PageHeader
        title="Quota"
        actions={[
          { key: "skip", label: "Hidden", hidden: true },
          { key: "export", label: "Export", order: 20 },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hidden" })).toBeNull();
    expect(
      container.querySelectorAll('[data-pm-extension-point="actions"]'),
    ).toHaveLength(1);
  });

  it("keeps custom owner action controls keyboard accessible", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <PageHeader
        title="Quota"
        actions={[{ key: "reset", label: "Reset" }]}
        onAction={onAction}
        actionContent={
          <label>
            Scope
            <select defaultValue="all">
              <option value="all">All</option>
              <option value="local">Local</option>
            </select>
          </label>
        }
      />,
    );
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "reset" }),
      expect.any(Object),
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Scope" }),
      "local",
    );
    expect(screen.getByRole("combobox", { name: "Scope" })).toHaveValue(
      "local",
    );
  });
});
