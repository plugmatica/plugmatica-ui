import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Basic from "./demo/basic";
import Invalid from "./demo/invalid";
import Sizes from "./demo/sizes";
import Smart from "./demo/smart";

describe("Textarea documented demos", () => {
  it("previews the actual controlled message locally", async () => {
    render(<Basic />);
    const field = screen.getByRole("textbox", { name: "Message" });
    const button = screen.getByRole("button", { name: "Preview message" });
    fireEvent.change(field, { target: { value: "A concrete team update" } });
    fireEvent.click(button);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Local preview: A concrete team update",
      ),
    );
    fireEvent.change(field, { target: { value: "A revised update" } });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("demonstrates minimum length, generated alert and accessible recovery", () => {
    render(<Invalid />);
    const field = screen.getByRole("textbox", { name: "Feedback" });
    expect(field).toHaveValue("Not detailed enough");
    fireEvent.change(field, { target: { value: "Short" } });
    fireEvent.blur(field);
    expect(field).toHaveAttribute("aria-invalid", "true");
    const refs = field.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
    expect(refs).toHaveLength(2);
    expect(document.getElementById(refs[1])).toBe(screen.getByRole("alert"));
    fireEvent.change(field, {
      target: { value: "There were several unexpected errors on the page." },
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Minimum length met");
  });

  it("provides distinct labelled, editable sizes", () => {
    render(<Sizes />);
    const labels = [
      "Small — short internal note",
      "Medium — default editing size",
      "Large — longer description",
    ];
    for (const name of labels)
      expect(screen.getByRole("textbox", { name })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: labels[0] })).toHaveAttribute(
      "data-size",
      "sm",
    );
    expect(screen.getByRole("textbox", { name: labels[1] })).toHaveAttribute(
      "data-size",
      "md",
    );
    expect(screen.getByRole("textbox", { name: labels[2] })).toHaveAttribute(
      "data-size",
      "lg",
    );
  });

  it("uses a real maxLength count and local remaining-character feedback", () => {
    render(<Smart />);
    const field = screen.getByRole("textbox", {
      name: "Summary with an 80-character limit",
    });
    fireEvent.change(field, { target: { value: "A short summary" } });
    expect(screen.getByText("15 / 80")).toBeInTheDocument();
    expect(screen.getByText("65 characters remaining.")).toBeInTheDocument();
    expect(field.getAttribute("aria-describedby")).toBeTruthy();
  });

  it("provides a dedicated auto-resize area with explicit row limits", () => {
    render(<Smart />);
    const field = screen.getByRole("textbox", {
      name: "Notes that grow with each new line",
    });
    expect(field).toHaveAttribute("data-auto-resize", "");
    fireEvent.change(field, {
      target: { value: "Line one\nLine two\nLine three\nLine four" },
    });
    expect(field).toHaveValue("Line one\nLine two\nLine three\nLine four");
  });
});
