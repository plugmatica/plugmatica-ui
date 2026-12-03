import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Sizes from "./demo/sizes";
import Validation from "./demo/invalid";
import Disabled from "./demo/disabled";
import Adornments from "./demo/adornments";

describe("Input documentation interactions", () => {
  it("shows a controlled email preview", () => {
    render(<Basic />);
    fireEvent.change(screen.getByRole("textbox", { name: "Email address" }), {
      target: { value: "dev@example.com" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Current value: dev@example.com",
    );
  });
  it("labels all three sizes", () => {
    render(<Sizes />);
    for (const [label, size] of [
      ["Small", "sm"],
      ["Medium", "md"],
      ["Large", "lg"],
    ] as const) {
      expect(
        screen.getByRole("textbox", { name: new RegExp(label) }),
      ).toHaveAttribute("data-size", size);
    }
  });
  it("submits an error and recovers when corrected", async () => {
    render(<Validation />);
    const input = screen.getByRole("textbox", { name: "Contact email" });
    fireEvent.click(screen.getByRole("button", { name: "Validate email" }));
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    expect(input).toHaveAttribute("aria-describedby", "input-email-error");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter an email address",
    );
    fireEvent.change(input, { target: { value: "alex@example.com" } });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Email format is valid",
    );
  });
  it("toggles editing without changing read-only semantics", () => {
    render(<Disabled />);
    const editable = screen.getByRole("textbox", { name: /Account name/ });
    const readonly = screen.getByRole("textbox", { name: /Reference ID/ });
    expect(editable).toBeDisabled();
    expect(readonly).toHaveAttribute("readonly");
    fireEvent.click(screen.getByRole("button", { name: "Enable editing" }));
    expect(editable).not.toBeDisabled();
    fireEvent.change(editable, { target: { value: "New name" } });
    expect(editable).toHaveValue("New name");
  });
  it("clears a query and sets a local example subdomain", () => {
    render(<Adornments />);
    const search = screen.getByRole("textbox", { name: "Search phrase" });
    const subdomain = screen.getByRole("textbox", {
      name: "Workspace subdomain",
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Clear search phrase" }),
    );
    expect(search).toHaveValue("");
    expect(screen.getByText("Search phrase cleared.")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Clear search phrase" }),
    ).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: "Use example subdomain" }),
    );
    expect(subdomain).toHaveValue("demo");
    expect(
      screen.getByText(/Preview \(local only\): demo\.app/),
    ).toBeInTheDocument();
  });
});
