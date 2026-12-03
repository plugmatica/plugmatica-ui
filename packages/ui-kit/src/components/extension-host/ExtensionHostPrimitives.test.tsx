import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  ExtensionFieldHost,
  ExtensionLoadingState,
} from "./ExtensionHostPrimitives";
import ExtensionFieldHostDemo from "./demo/field-host";

it("associates an explicit extension label with the interactive child", () => {
  render(
    <ExtensionFieldHost label="Reference" htmlFor="extension-ref" required>
      <input id="extension-ref" required />
    </ExtensionFieldHost>,
  );
  expect(screen.getByRole("textbox", { name: "Reference" })).toBeRequired();
});

it("renders non-associating label text when htmlFor is absent", () => {
  const { container } = render(
    <ExtensionFieldHost label="External display">
      <output>Value</output>
    </ExtensionFieldHost>,
  );
  expect(container.querySelector("label")).toBeNull();
  expect(screen.getByText("External display").tagName).toBe("SPAN");
});

it("preserves zero as renderable label and exposes loading status", () => {
  render(
    <>
      <ExtensionFieldHost label={0}>
        <input aria-label="Number" />
      </ExtensionFieldHost>
      <ExtensionLoadingState label="Loading sample" />
    </>,
  );
  expect(screen.getByText("0")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Loading sample");
});

it("the canonical host demo uses a required named input and retains local actions", () => {
  render(<ExtensionFieldHostDemo />);
  const input = screen.getByRole("textbox", { name: "Reference" });
  expect(input).toBeRequired();
  fireEvent.change(input, { target: { value: "EXT-999" } });
  fireEvent.click(screen.getByRole("button", { name: "Preview locally" }));
  expect(screen.getByText("Previewed EXT-999")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Show loading" }));
  expect(screen.getByText("Simulated extension loading")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Hide loading" }));
  expect(screen.queryByText("Simulated extension loading")).toBeNull();
  fireEvent.change(input, { target: { value: "" } });
  expect(
    screen.getByRole("button", { name: "Preview locally" }),
  ).toBeDisabled();
});
