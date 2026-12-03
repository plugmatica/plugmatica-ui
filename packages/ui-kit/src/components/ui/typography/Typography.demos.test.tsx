import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Basic from "./demo/basic";
import Scale from "./demo/scale";
import Semantics from "./demo/semantics";

describe("Typography demos", () => {
  it("basic preserves semantic heading order, descriptive copy and local-status honesty", () => {
    render(<Basic />);
    expect(
      screen.getByRole("heading", { name: "Workspace overview", level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Connection status", level: 3 }),
    ).toBeInTheDocument();
    expect(screen.getByText(/no live service connection/i)).toBeInTheDocument();
  });

  it("editable type scale updates every size without losing accessible input labelling", () => {
    render(<Scale />);
    const input = screen.getByRole("textbox", { name: "Preview text" });
    fireEvent.change(input, {
      target: { value: "A custom readable specimen" },
    });
    expect(screen.getAllByText("A custom readable specimen")).toHaveLength(6);
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getAllByText("Sample text")).toHaveLength(6);
  });

  it("semantic colour examples remain readable and distinct", () => {
    render(<Semantics />);
    expect(screen.getByText("Connection healthy")).toHaveAttribute(
      "data-color",
      "success",
    );
    expect(screen.getByText("Configuration needs review")).toHaveAttribute(
      "data-color",
      "warning",
    );
    expect(screen.getByText("Deployment failed")).toHaveAttribute(
      "data-color",
      "danger",
    );
  });

  it("truncation toggles and preserves the exact full accessible text", () => {
    render(<Semantics />);
    const value = screen.getByText(
      /Notifications service — production deployment/,
    );
    expect(value).toHaveAttribute("data-truncate");
    expect(value).toHaveAttribute(
      "title",
      expect.stringMatching(/European workspace administrators/),
    );
    const button = screen.getByRole("button", { name: "Show full name" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(value).not.toHaveAttribute("data-truncate");
    expect(value).not.toHaveAttribute("title");
    const collapse = screen.getByRole("button", { name: "Truncate name" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(collapse);
    expect(value).toHaveAttribute("data-truncate");
  });
});
