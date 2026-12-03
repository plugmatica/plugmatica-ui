import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "./Resizable";

describe("Resizable", () => {
  it("renders correctly", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Two</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
  });

  it("applies direction data attribute correctly", () => {
    const { container } = render(
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Two</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const group = container.querySelector('[data-group="true"]');
    expect(group).toHaveAttribute("data-panel-group-direction", "vertical");
    expect(group).toHaveClass("pm-resizable-group");
    expect(container.querySelectorAll(".pm-resizable-panel")).toHaveLength(2);
  });

  it("gives an unnamed separator an accessible fallback label", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel>Files</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>Preview</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(
      screen.getByRole("separator", { name: "Resize panels" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("separator").querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("preserves an explicit accessible label on vertical separators", () => {
    render(
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel>Editor</ResizablePanel>
        <ResizableHandle aria-label="Resize editor and results" />
        <ResizablePanel>Results</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(
      screen.getByRole("separator", { name: "Resize editor and results" }),
    ).toHaveAttribute("data-direction", "vertical");
  });

  it("supports nested groups", () => {
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel>Sidebar</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel>Header</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>Content</ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(screen.getByText("Sidebar")).toBeInTheDocument();
    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.getByText("Content")).toBeInTheDocument();
  });
});
