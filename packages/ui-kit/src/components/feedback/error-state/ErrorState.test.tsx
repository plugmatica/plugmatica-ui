import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ErrorState } from "./ErrorState";

describe("ErrorState", () => {
  it("places the built-in translated Retry action exactly where declared", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <ErrorState
        actions={[
          { key: "diagnostics", label: "Diagnostics", variant: "text" },
          { key: "retry" },
          {
            key: "contact-support",
            label: "Contact support",
            variant: "outlined",
          },
          { key: "ignore", label: "Ignore", hidden: true },
        ]}
        onAction={onAction}
      />,
    );
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["Diagnostics", "Retry", "Contact support"]);
    expect(screen.getByRole("button", { name: "Retry" })).toHaveAttribute(
      "data-pm-extension-key",
      "retry",
    );
    expect(
      screen.queryByRole("button", { name: "Ignore" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ key: "retry", label: "Retry" }),
      expect.any(Object),
    );
  });

  it("does not create implicit Retry and honours explicit retry labels/disabled state", () => {
    const { rerender } = render(<ErrorState title="Failed" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(
      <ErrorState
        actions={[
          { key: "retry", label: "Try connection again", disabled: true },
        ]}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Try connection again" }),
    ).toBeDisabled();
  });

  it("requires labels for non-retry actions and rejects duplicate keys", () => {
    expect(() =>
      render(<ErrorState actions={[{ key: "inspect", label: undefined! }]} />),
    ).toThrow("EmptyState: action 'inspect' requires a label.");
    expect(() =>
      render(
        <ErrorState
          actions={[{ key: "retry" }, { key: "retry", label: "Again" }]}
        />,
      ),
    ).toThrow("EmptyState: duplicate action key 'retry'.");
  });

  it("preserves legacy retry and secondary actions without changing their identities", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <ErrorState
        retryAction={{}}
        secondaryAction={{ key: "diagnostics", label: "Diagnostics" }}
        onAction={onAction}
      />,
    );
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["Retry", "Diagnostics"]);
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onAction.mock.calls[0][0].key).toBe("retry");
  });

  it("keeps legacy primary-action precedence and disallows ambiguous action sources", () => {
    const { rerender } = render(
      <ErrorState
        primaryAction={{ key: "settings", label: "Settings" }}
        retryAction={{}}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Retry" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Settings" }),
    ).toBeInTheDocument();
    expect(() =>
      rerender(<ErrorState actions={[{ key: "retry" }]} retryAction={{}} />),
    ).toThrow("ErrorState: actions cannot be combined");
  });
});
