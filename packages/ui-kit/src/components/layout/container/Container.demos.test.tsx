import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BasicContainerDemo from "./demo/basic";
import ContainerPaddingDemo from "./demo/padding";
import ContainerSizesDemo from "./demo/sizes";

describe("Container demo coverage", () => {
  it("basic example keeps article semantics and exposes a native disclosure", () => {
    render(<BasicContainerDemo />);
    expect(screen.getByText("A readable, centered article")).toBeInTheDocument();
    const summary=screen.getByText("Show the article notes");
    expect(summary.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
  });
  it("vertical padding example changes only its padding data contract", () => {
    const { container }=render(<ContainerPaddingDemo />);
    const choice=screen.getByLabelText("Vertical padding") as HTMLSelectElement;
    const preview=container.querySelector('[data-slot="container"]');
    expect(preview).toHaveAttribute("data-padding", "md");
    expect(preview).toHaveAttribute("data-size", "sm");
    fireEvent.change(choice,{target:{value:"lg"}});
    expect(preview).toHaveAttribute("data-padding", "lg");
    expect(screen.getByRole("status")).toHaveTextContent("Active vertical preset: lg");
    fireEvent.change(choice,{target:{value:"none"}});
    expect(preview).toHaveAttribute("data-padding", "none");
    expect(choice.getAttribute("aria-controls")).toBe(preview?.id);
  });
  it("size example changes max-width preset and reports its token limit", () => {
    const { container }=render(<ContainerSizesDemo />);
    const choice=screen.getByLabelText("Maximum content width") as HTMLSelectElement;
    fireEvent.change(choice,{target:{value:"full"}});
    const preview=container.querySelector('[data-slot="container"]');
    expect(preview).toHaveAttribute("data-size", "full");
    expect(screen.getByRole("status")).toHaveTextContent("Selected: full");
    expect(screen.getByText(/maximum width: none/)).toBeInTheDocument();
    expect(choice.getAttribute("aria-controls")).toBe(preview?.id);
  });
  it("two instances generate distinct accessible chooser and preview IDs", () => {
    const { container }=render(<><ContainerPaddingDemo /><ContainerPaddingDemo /></>);
    const selects=screen.getAllByLabelText("Vertical padding");
    expect(selects).toHaveLength(2);
    expect(selects[0].id).not.toBe(selects[1].id);
    for(const select of selects){
      const previewId=select.getAttribute("aria-controls");
      expect(previewId).toBeTruthy();
      expect(container.querySelectorAll(`[id="${previewId}"]`)).toHaveLength(1);
    }
  });
});
