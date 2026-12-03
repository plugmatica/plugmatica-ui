import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner";

/** Mounted React contracts. Not counted as passed until UI Kit Vitest runs. */
describe("Spinner", () => {
  it("is decorative and medium sized by default", () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector(".pm-spinner");
    expect(spinner).toHaveAttribute("aria-hidden", "true");
    expect(spinner).toHaveAttribute("data-size", "md");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("becomes a named status when aria-label is provided", () => {
    render(<Spinner aria-label="Loading customers" />);
    expect(
      screen.getByRole("status", { name: "Loading customers" }),
    ).toBeInTheDocument();
  });

  it("becomes a named status when aria-labelledby points to a visible label", () => {
    render(
      <>
        <span id="spinner-state">Loading orders</span>
        <Spinner aria-labelledby="spinner-state" />
      </>,
    );
    expect(
      screen.getByRole("status", { name: "Loading orders" }),
    ).not.toHaveAttribute("aria-hidden");
  });

  it("empty and whitespace labels do not expose an anonymous status", () => {
    const { container } = render(
      <Spinner aria-label="   " aria-labelledby=" " />,
    );
    expect(container.querySelector(".pm-spinner")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("respects an explicit role when a valid label is present", () => {
    render(<Spinner role="img" aria-label="Progress spinning" />);
    expect(
      screen.getByRole("img", { name: "Progress spinning" }),
    ).toBeInTheDocument();
  });

  it("forwards native attributes, user styles and the size prop", () => {
    const style = { color: "rebeccapurple" };
    const { container } = render(
      <Spinner
        size="lg"
        id="sync"
        title="Syncing"
        className="user-class"
        style={style}
      />,
    );
    const spinner = container.querySelector(".pm-spinner");
    expect(spinner).toHaveAttribute("data-size", "lg");
    expect(spinner).toHaveClass("user-class");
    expect(spinner).toHaveAttribute("title", "Syncing");
    expect(spinner).toHaveAttribute("id", "sync");
    // The DOM normalizes CSS named colours (e.g. rebeccapurple) to RGB.
    expect(spinner).toHaveStyle({ color: "rgb(102, 51, 153)" });
  });
});
