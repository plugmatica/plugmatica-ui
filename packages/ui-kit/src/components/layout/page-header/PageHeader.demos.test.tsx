import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import BasicDemo from "./demo/basic";
import ActionsDemo from "./demo/actions";
import NarrowDemo from "./demo/narrow";

describe("PageHeader live documentation demos", () => {
  it("renders the canonical basic page title without an action region", () => {
    const { container } = render(<BasicDemo />);
    expect(
      screen.getByRole("heading", { name: "Customers", level: 1 }),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-pm-extension-point="actions"]'),
    ).toBeNull();
  });

  it("adds and resets local sample records through semantic owner actions", async () => {
    const user = userEvent.setup();
    render(<ActionsDemo />);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 2");
    await user.click(
      screen.getByRole("button", { name: "Add sample customer" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Showing 3 of 3");
    expect(screen.getByText(/Sample customer 3/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset sample" }));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 2");
    expect(screen.queryByText(/Sample customer 3/)).toBeNull();
  });

  it("filters owner-defined records with a labelled actionContent control", async () => {
    render(<ActionsDemo />);
    fireEvent.click(screen.getByRole("combobox", { name: "Show customers" }));
    fireEvent.click(
      await screen.findByRole("option", { name: "Active customers" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 2");
    expect(screen.queryByText(/Ridgeway/)).toBeNull();
    fireEvent.click(screen.getByRole("combobox", { name: "Show customers" }));
    fireEvent.click(
      await screen.findByRole("option", { name: "All customers" }),
    );
    expect(screen.getByText(/Ridgeway/)).toBeInTheDocument();
  });

  it("resizes the narrow preview with its labelled range control", () => {
    render(<NarrowDemo />);
    const slider = screen.getByRole("slider", {
      name: /Preview container width/,
    });
    fireEvent.keyDown(slider, { key: "End" });
    for (let step = 0; step < 32; step++)
      fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("600 px");
    expect(slider).toHaveAttribute("aria-valuenow", "600");
  });

  it("uses the semantic action lifecycle to change preview width", async () => {
    const user = userEvent.setup();
    render(<NarrowDemo />);
    await user.click(
      screen.getByRole("button", { name: "Use expanded preview" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("760 px");
    await user.click(
      screen.getByRole("button", { name: "Use compact preview" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("305 px");
  });
});
