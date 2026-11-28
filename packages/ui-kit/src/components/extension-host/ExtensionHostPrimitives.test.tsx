import * as React from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ExtensionFieldHost, ExtensionLoadingState } from "./ExtensionHostPrimitives";

it("associates an explicit extension label with the interactive child", () => {
  render(<ExtensionFieldHost label="Reference" htmlFor="extension-ref" required>
    <input id="extension-ref" required />
  </ExtensionFieldHost>);
  expect(screen.getByRole("textbox", { name: "Reference" })).toBeRequired();
});

it("renders non-associating label text when htmlFor is absent", () => {
  const { container } = render(<ExtensionFieldHost label="External display"><output>Value</output></ExtensionFieldHost>);
  expect(container.querySelector("label")).toBeNull();
  expect(screen.getByText("External display").tagName).toBe("SPAN");
});

it("preserves zero as renderable label and exposes loading status", () => {
  render(<><ExtensionFieldHost label={0}><input aria-label="Number" /></ExtensionFieldHost>
    <ExtensionLoadingState label="Loading sample" /></>);
  expect(screen.getByText("0")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Loading sample");
});
