import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { Slider } from "./Slider";

describe("Slider Component", () => {
  it("renders a labelled single-value slider", () => {
    render(
      <Slider aria-label="Volume" defaultValue={[50]} max={100} step={1} />,
    );
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });

  it("supports distinct accessible labels for range thumbs", () => {
    render(
      <Slider
        defaultValue={[25, 75]}
        max={100}
        step={1}
        thumbAriaLabels={["Minimum price", "Maximum price"]}
      />,
    );

    expect(
      screen.getByRole("slider", { name: "Minimum price" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Maximum price" }),
    ).toBeInTheDocument();
  });

  it("respects caller-provided single-thumb names and a read-only state", () => {
    const { rerender } = render(
      <Slider aria-label="Brightness" value={[35]} step={5} />,
    );
    expect(screen.getByRole("slider", { name: "Brightness" })).toHaveAttribute(
      "aria-valuenow",
      "35",
    );
    rerender(<Slider aria-label="Brightness" value={[40]} disabled />);
    expect(screen.getByRole("slider", { name: "Brightness" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("marks vertical sliders with Radix orientation semantics", () => {
    const { container } = render(
      <Slider
        aria-label="Vertical threshold"
        defaultValue={[40]}
        orientation="vertical"
        inverted
      />,
    );

    expect(container.querySelector(".pm-slider")).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
    expect(container.querySelector(".pm-slider-track")).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
  });

  it("forwards form accessibility state to the interactive thumb", () => {
    render(
      <Slider
        aria-label="Threshold"
        aria-invalid="true"
        aria-required="true"
        defaultValue={[25]}
      />,
    );
    const thumb = screen.getByRole("slider", { name: "Threshold" });
    expect(thumb).toHaveAttribute("aria-invalid", "true");
    expect(thumb).toHaveAttribute("aria-required", "true");
  });
});
