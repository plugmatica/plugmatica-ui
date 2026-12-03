import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BasicContainerDemo from "./demo/basic";
import ContainerPaddingDemo from "./demo/padding";
import ContainerSizesDemo from "./demo/sizes";

describe("Container demo coverage", () => {
  it("basic example uses the public Collapsible disclosure", () => {
    render(<BasicContainerDemo />);
    expect(
      screen.getByText("A readable, centered article"),
    ).toBeInTheDocument();
    const trigger = screen.getByRole("button", {
      name: "Show the article notes",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/Compose a centered guide/)).toBeVisible();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
  it("vertical padding example changes only its padding data contract", async () => {
    const { container } = render(<ContainerPaddingDemo />);
    const choice = screen.getByRole("combobox", { name: "Vertical padding" });
    const preview = container.querySelector('[data-slot="container"]');
    expect(preview).toHaveAttribute("data-padding", "md");
    expect(preview).toHaveAttribute("data-size", "sm");
    fireEvent.click(choice);
    fireEvent.click(await screen.findByRole("option", { name: "lg" }));
    expect(preview).toHaveAttribute("data-padding", "lg");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Active vertical preset: lg",
    );
    fireEvent.click(choice);
    fireEvent.click(await screen.findByRole("option", { name: "none" }));
    expect(preview).toHaveAttribute("data-padding", "none");
    expect(preview?.id).toBeTruthy();
  });
  it("size example changes max-width preset and reports its token limit", async () => {
    const { container } = render(<ContainerSizesDemo />);
    const choice = screen.getByRole("combobox", {
      name: "Maximum content width",
    });
    fireEvent.click(choice);
    fireEvent.click(await screen.findByRole("option", { name: "full (none)" }));
    const preview = container.querySelector('[data-slot="container"]');
    expect(preview).toHaveAttribute("data-size", "full");
    expect(screen.getByRole("status")).toHaveTextContent("Selected: full");
    expect(screen.getByText(/maximum width: none/)).toBeInTheDocument();
    expect(preview?.id).toBeTruthy();
  });
  it("two instances generate distinct accessible chooser and preview IDs", () => {
    const { container } = render(
      <>
        <ContainerPaddingDemo />
        <ContainerPaddingDemo />
      </>,
    );
    const selects = screen.getAllByRole("combobox", {
      name: "Vertical padding",
    });
    expect(selects).toHaveLength(2);
    expect(selects[0].id).not.toBe(selects[1].id);
    for (const select of selects)
      expect(
        container.querySelector(`label[for="${select.id}"]`),
      ).toBeInTheDocument();
    const previews = Array.from(
      container.querySelectorAll('[data-slot="container"]'),
    );
    expect(previews).toHaveLength(2);
    expect(previews[0].id).not.toBe(previews[1].id);
  });
});
