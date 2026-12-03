import { DemoExtensionHost } from "../../../demo-support/DemoExtensionHost";
import * as React from "react";
import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders a native button with type button by default", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it("keeps icon size independent from button size", () => {
    render(
      <Button
        size="sm"
        iconSize="lg"
        density="compact"
        shape="circle"
        leading={<svg aria-hidden="true" />}
        aria-label="Command menu"
      />,
    );

    const button = screen.getByRole("button", { name: "Command menu" });
    expect(button).toHaveAttribute("data-size", "sm");
    expect(button).toHaveAttribute("data-icon-size", "lg");
    expect(button).toHaveAttribute("data-density", "compact");
    expect(button).toHaveAttribute("data-icon-only");
  });

  it("defaults icon size to the selected button size", () => {
    render(
      <Button size="lg" leading={<svg aria-hidden="true" />}>
        Install
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Install" })).toHaveAttribute(
      "data-icon-size",
      "lg",
    );
  });

  it("uses the resolved icon size for the loading spinner", () => {
    const { container } = render(
      <Button loading iconSize="lg">
        Saving
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Saving" });
    const spinner = container.querySelector(".pm-spinner");

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-disabled");
    expect(spinner).toHaveAttribute("data-size", "lg");
  });

  it("warns in development when an icon-only button has no accessible name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    render(<Button leading={<svg aria-hidden="true" />} />);

    expect(warn).toHaveBeenCalledWith(
      "Button: icon-only buttons must have an accessible name via aria-label or aria-labelledby.",
    );
    warn.mockRestore();
  });

  it("renders the child element as the root when asChild is used", () => {
    render(
      <Button asChild variant="outlined" className="extra-class">
        <a href="/plugins">Plugins</a>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Plugins" });
    expect(link).toHaveClass("pm-btn");
    expect(link).toHaveClass("extra-class");
    expect(link).toHaveAttribute("href", "/plugins");
    expect(link).toHaveAttribute("data-variant", "outlined");
    expect(link.querySelector(".pm-btn-content")).toBeInTheDocument();
  });

  it("prevents disabled asChild links from firing child or button clicks", () => {
    const childClick = vi.fn();
    const buttonClick = vi.fn();

    render(
      <Button asChild disabled onClick={buttonClick}>
        <a href="/plugins" onClick={childClick}>
          Plugins
        </a>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Plugins" });
    fireEvent.click(link);

    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("data-disabled");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link).not.toHaveAttribute("disabled");
    expect(childClick).not.toHaveBeenCalled();
    expect(buttonClick).not.toHaveBeenCalled();
  });
});

it("supports structured full-width actions without changing the click owner", async () => {
  const onClick = vi.fn();
  render(
    <Button
      extension="button.test.structured"
      fullWidth
      multiline
      justify="between"
      onClick={onClick}
    >
      Inspect item
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Inspect item" });
  expect(button).toHaveAttribute("data-full-width");
  expect(button).toHaveAttribute("data-multiline");
  expect(button).toHaveAttribute("data-justify", "between");
  fireEvent.click(button);
  await vi.waitFor(() => expect(onClick).toHaveBeenCalledTimes(1));
});

it("forwards structured sizing through asChild and leaves default actions unchanged", () => {
  const { rerender } = render(
    <Button asChild fullWidth multiline justify="between">
      <a href="/items">Items</a>
    </Button>,
  );
  const link = screen.getByRole("link", { name: "Items" });
  expect(link).toHaveAttribute("data-full-width");
  expect(link).toHaveAttribute("data-multiline");
  rerender(<Button>Save default</Button>);
  const button = screen.getByRole("button", { name: "Save default" });
  expect(button).not.toHaveAttribute("data-full-width");
  expect(button).not.toHaveAttribute("data-multiline");
});
describe("component interaction regressions", () => {
  it("keeps a single asChild element, its ref, and extension content", async () => {
    const childRef = React.createRef<HTMLAnchorElement>();
    const outerRef = React.createRef<HTMLButtonElement>();
    const click = vi.fn();
    render(
      <DemoExtensionHost
        surface="action"
        runtime={{
          renderUi: ({ point }) =>
            point === "content.after" ? <span>badge</span> : null,
        }}
      >
        <Button asChild ref={outerRef} onClick={click}>
          <a ref={childRef} href="#details">
            Details
          </a>
        </Button>
      </DemoExtensionHost>,
    );
    const link = screen.getByRole("link", { name: "Detailsbadge" });
    expect(childRef.current).toBe(link);
    expect(outerRef.current).toBe(link);
    await userEvent.click(link);
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  });
});

describe("Button owner-action feedback", () => {
  it("deduplicates the same action and onClick callback", async () => {
    const shared = vi.fn();
    render(
      <Button action={shared} onClick={shared}>
        Run shared handler
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Run shared handler" }));
    await waitFor(() => expect(shared).toHaveBeenCalledTimes(1));
  });

  it("reports successful results and rejected actions through their separate callbacks", async () => {
    const onActionResult = vi.fn();
    const onActionError = vi.fn();
    render(
      <>
        <Button
          action={() => Promise.resolve("sample saved")}
          onActionResult={onActionResult}
        >
          Save sample
        </Button>
        <Button
          action={async () => {
            throw new Error("sample failure");
          }}
          onActionError={onActionError}
        >
          Fail sample
        </Button>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save sample" }));
    await waitFor(() =>
      expect(onActionResult).toHaveBeenCalledWith("sample saved"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Fail sample" }));
    await waitFor(() => expect(onActionError).toHaveBeenCalledTimes(1));
    expect(onActionError.mock.calls[0][0].message).toBe("sample failure");
  });
});

describe("Button logical layout regressions", () => {
  it("preserves native click semantics and accessible label in a narrow RTL action", async () => {
    const onClick = vi.fn();
    render(
      <div dir="rtl">
        <Button
          fullWidth
          justify="start"
          leading={<span aria-hidden="true">*</span>}
          onClick={onClick}
        >
          ALongUnbrokenNameThatMustBeEllipsizedWithoutLosingItsAccessibleText
        </Button>
      </div>,
    );
    const action = screen.getByRole("button", { name: /ALongUnbrokenName/ });
    expect(action).toHaveAttribute("data-full-width");
    expect(action).toHaveAttribute("data-justify", "start");
    fireEvent.click(action);
    await waitFor(() => expect(onClick).toHaveBeenCalledTimes(1));
  });
});
