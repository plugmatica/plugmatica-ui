import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, it, expect } from "vitest";
import { DescriptionList } from "./DescriptionList";

describe("DescriptionList Component", () => {
  it("supports multi-column layout and item spans", () => {
    render(
      <DescriptionList
        items={[
          { label: "Label 1", value: "Value 1" },
          { label: "Label 2", value: "Value 2", span: 2 },
          { label: "Label 3", value: "Value 3", span: "full" },
        ]}
        columns={2}
        data-testid="dl"
      />,
    );

    const dl = screen.getByTestId("dl");
    expect(dl).toHaveAttribute("data-columns", "2");
    expect(dl).toHaveStyle({ "--pm-description-list-columns": "2" });

    expect(screen.getByText("Label 1").parentElement).toHaveAttribute(
      "data-span",
      "1",
    );
    expect(screen.getByText("Label 2").parentElement).toHaveAttribute(
      "data-span",
      "2",
    );
    expect(screen.getByText("Label 3").parentElement).toHaveAttribute(
      "data-span",
      "full",
    );
  });

  it("clamps numeric spans to the configured column count", () => {
    render(
      <DescriptionList
        items={[{ label: "Label 1", value: "Value 1", span: 4 }]}
        columns={2}
      />,
    );

    expect(screen.getByText("Label 1").parentElement).toHaveAttribute(
      "data-span",
      "2",
    );
  });
});

// Mounted interaction/semantics acceptance requires Vitest and jsdom.
describe("DescriptionList RTL and status semantics", () => {
  it("preserves semantic term/value nodes with a screen-reader status", () => {
    const { container } = render(
      <DescriptionList
        items={[{ label: "Account", value: "Active", status: "success" }]}
      />,
    );
    const dl = container.querySelector("dl");
    expect(dl).toBeInTheDocument();
    expect(dl?.querySelectorAll("dt")).toHaveLength(1);
    expect(dl?.querySelectorAll("dd")).toHaveLength(1);
    expect(
      dl?.querySelector(".pm-description-list-status-dot"),
    ).toHaveAttribute("aria-hidden", "true");
    expect(dl?.querySelector(".sr-only")).toHaveTextContent(/success/i);
  });

  it("keeps caller style overrides while retaining prop-driven column geometry", () => {
    const { container } = render(
      <DescriptionList
        columns={2}
        style={
          {
            "--pm-description-list-label-padding-inline-end": "27px",
          } as React.CSSProperties
        }
        items={[{ label: "Issuer", value: "active" }]}
      />,
    );
    expect(container.querySelector("dl")).toHaveStyle({
      "--pm-description-list-columns": "2",
      "--pm-description-list-label-padding-inline-end": "27px",
    });
  });
});
