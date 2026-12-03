import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import BasicPageDemo from "./demo/basic";
import PageSectionsDemo from "./demo/sections";

describe("Page documentation demos", () => {
  it("changes the local reporting period and preserves a named preview region", async () => {
    render(<BasicPageDemo />);
    expect(
      screen.getByRole("region", { name: /customer overview example/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("1,284")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("combobox", { name: "Reporting period" }));
    fireEvent.click(await screen.findByRole("option", { name: "Last month" }));
    expect(screen.getByText("1,236")).toBeInTheDocument();
    expect(screen.getByText("35")).toBeInTheDocument();
  });

  it("expands and collapses local activity details", async () => {
    const user = userEvent.setup();
    render(<BasicPageDemo />);
    await user.click(screen.getByRole("button", { name: "Show activity" }));
    expect(screen.getByRole("status")).toHaveTextContent("12 account notes");
    await user.click(screen.getByRole("button", { name: "Hide activity" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("reorders the actual direct owner sections in DOM order", async () => {
    const { container } = render(<PageSectionsDemo />);
    const order = () =>
      Array.from(container.querySelectorAll(".pm-page > .pm-card")).map(
        (card) => card.textContent ?? "",
      );
    expect(order()[0]).toContain("Inbound");
    fireEvent.click(screen.getByRole("combobox", { name: "First section" }));
    fireEvent.click(await screen.findByRole("option", { name: "Outbound" }));
    expect(order()[0]).toContain("Outbound");
    expect(order()[1]).toContain("Inbound");
  });

  it("hides and restores the exception section without removing the others", async () => {
    const user = userEvent.setup();
    render(<PageSectionsDemo />);
    expect(
      screen.getByText(/Three sample items need review/),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hide exceptions" }));
    expect(screen.queryByText(/Three sample items need review/)).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Visible owner sections: 2",
    );
    await user.click(screen.getByRole("button", { name: "Show exceptions" }));
    expect(
      screen.getByText(/Three sample items need review/),
    ).toBeInTheDocument();
  });
});
