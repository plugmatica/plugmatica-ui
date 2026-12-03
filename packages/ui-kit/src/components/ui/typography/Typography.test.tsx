import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { Text, Typography } from "./Typography";

describe("Typography", () => {
  it("renders Typography.Text", () => {
    render(<Typography.Text>Hello typography</Typography.Text>);

    expect(screen.getByText("Hello typography")).toBeInTheDocument();
  });

  it("renders the requested element using the as prop", () => {
    render(<Typography.Text as="p">Paragraph text</Typography.Text>);

    const text = screen.getByText("Paragraph text");

    expect(text.tagName).toBe("P");
  });

  it("applies text styling data attributes", () => {
    render(
      <Typography.Text
        size="sm"
        weight="semibold"
        color="muted"
        leading="tight"
      >
        Styled text
      </Typography.Text>,
    );

    const text = screen.getByText("Styled text");

    expect(text).toHaveAttribute("data-slot", "typography-text");
    expect(text).toHaveAttribute("data-size", "sm");
    expect(text).toHaveAttribute("data-weight", "semibold");
    expect(text).toHaveAttribute("data-color", "muted");
    expect(text).toHaveAttribute("data-leading", "tight");
  });

  it("forwards explicit formatting through component-owned attributes", () => {
    const { rerender } = render(
      <Typography.Text as="p" italic underline align="center">
        Preview
      </Typography.Text>,
    );
    const text = screen.getByText("Preview");
    expect(text).toHaveAttribute("data-italic");
    expect(text).toHaveAttribute("data-underline");
    expect(text).toHaveAttribute("data-text-align", "center");
    rerender(<Typography.Text as="p">Preview</Typography.Text>);
    expect(text).not.toHaveAttribute("data-italic");
    expect(text).not.toHaveAttribute("data-underline");
    expect(text).not.toHaveAttribute("data-text-align");
  });

  it("adds truncate data attribute when truncate is true", () => {
    render(<Typography.Text truncate>Truncated text</Typography.Text>);

    expect(screen.getByText("Truncated text")).toHaveAttribute("data-truncate");
  });

  it("adds nowrap data attribute when nowrap is true", () => {
    render(<Typography.Text nowrap>No wrap text</Typography.Text>);

    expect(screen.getByText("No wrap text")).toHaveAttribute("data-nowrap");
  });

  it("supports direct Text export", () => {
    render(<Text>Direct text</Text>);

    expect(screen.getByText("Direct text")).toBeInTheDocument();
  });
});

describe("Typography contracts", () => {
  it("forwards native label association and its ref", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <>
        <Typography.Text as="label" htmlFor="title-input" ref={ref}>
          Display name
        </Typography.Text>
        <input id="title-input" />
      </>,
    );
    const label = screen.getByText("Display name");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("for", "title-input");
    expect(ref.current).toBe(label);
    expect(screen.getByLabelText("Display name")).toBeInTheDocument();
  });

  it("keeps native heading rank separate from visual text size", () => {
    render(
      <Typography.Text as="h3" size="xs">
        Small semantic heading
      </Typography.Text>,
    );
    const heading = screen.getByRole("heading", {
      name: "Small semantic heading",
      level: 3,
    });
    expect(heading).toHaveAttribute("data-size", "xs");
  });

  it("forwards consumer class and style with both overflow attributes", () => {
    render(
      <Typography.Text
        as="div"
        className="consumer"
        style={{ maxWidth: 180 }}
        truncate
        nowrap
        title="Full label"
      >
        Full label
      </Typography.Text>,
    );
    const el = screen.getByTitle("Full label");
    expect(el).toHaveClass("pm-typography-text", "consumer");
    expect(el).toHaveAttribute("data-truncate");
    expect(el).toHaveAttribute("data-nowrap");
    expect(el).toHaveStyle({ maxWidth: "180px" });
  });

  it("supports semantic and inherited colours without altering the native element", () => {
    render(
      <>
        <Typography.Text as="p" color="subtle">
          Supporting copy
        </Typography.Text>
        <Typography.Text as="strong" color="inherit" weight="bold">
          Strong copy
        </Typography.Text>
      </>,
    );
    expect(screen.getByText("Supporting copy")).toHaveAttribute(
      "data-color",
      "subtle",
    );
    expect(screen.getByText("Strong copy").tagName).toBe("STRONG");
    expect(screen.getByText("Strong copy")).toHaveAttribute(
      "data-weight",
      "bold",
    );
  });
});
