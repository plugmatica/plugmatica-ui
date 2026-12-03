import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Accessibility from "./demo/accessibility";
import Basic from "./demo/basic";
import Sizes from "./demo/sizes";

describe("Spinner demos", () => {
  it("basic uses one decorative ring and one readable status", () => {
    const { container } = render(<Basic />);
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading example content",
    );
  });

  it("sizes changes the size prop and selected button state", () => {
    const { container } = render(<Sizes />);
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "data-size",
      "md",
    );
    fireEvent.click(screen.getByRole("button", { name: "lg" }));
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "data-size",
      "lg",
    );
    expect(screen.getByRole("button", { name: "lg" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "lg visual indicator selected",
    );
    fireEvent.click(screen.getByRole("button", { name: "sm" }));
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "data-size",
      "sm",
    );
  });

  it("accessibility demo links visible label, clears busy state and restores sync", () => {
    const { container } = render(<Accessibility />);
    const region = screen.getByRole("region", { name: "Sample records" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(
      screen.getByRole("status", { name: "Synchronising sample records" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "aria-labelledby",
      screen.getByText("Synchronising sample records").id,
    );
    fireEvent.click(screen.getByRole("button", { name: "Finish sample sync" }));
    expect(region).toHaveAttribute("aria-busy", "false");
    expect(container.querySelector(".pm-spinner")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sample records are ready",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Restart sample sync" }),
    );
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(
      screen.getByRole("status", { name: "Synchronising sample records" }),
    ).toBeInTheDocument();
  });
});
