import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./CopyButton";

describe("CopyButton", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is an action surface when given semantic identity", () => {
    render(
      <CopyButton extension="record.copy-id" value="42">
        Copy ID
      </CopyButton>,
    );

    const button = screen.getByRole("button", { name: "Copy ID" });
    expect(button).toHaveAttribute("data-pm-extension-surface", "action");
    expect(button).toHaveAttribute("data-pm-extension-key", "record.copy-id");
  });

  it("runs clipboard work through the canonical Button owner action", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const onCopied = vi.fn();

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <CopyButton value="pm_live_123" onCopied={onCopied}>
        Copy key
      </CopyButton>,
    );

    await user.click(screen.getByRole("button", { name: "Copy key" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("pm_live_123"));
    expect(onCopied).toHaveBeenCalledWith("pm_live_123");
  });
});

describe("CopyButton browser clipboard fallback", () => {
  const originalClipboard = Object.getOwnPropertyDescriptor(
    navigator,
    "clipboard",
  );
  const originalCopy = Object.getOwnPropertyDescriptor(document, "execCommand");
  afterEach(() => {
    if (originalClipboard)
      Object.defineProperty(navigator, "clipboard", originalClipboard);
    else Reflect.deleteProperty(navigator, "clipboard");
    if (originalCopy)
      Object.defineProperty(document, "execCommand", originalCopy);
    else Reflect.deleteProperty(document, "execCommand");
    vi.restoreAllMocks();
  });

  it("reports a legacy copy rejection rather than announcing false success", async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();
    const onCopyError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
    const copy = vi.fn(() => false);
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: copy,
    });

    render(
      <CopyButton
        value="demo-key"
        onCopied={onCopied}
        onCopyError={onCopyError}
      >
        Copy sample
      </CopyButton>,
    );
    await user.click(screen.getByRole("button", { name: "Copy sample" }));
    await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(1));
    expect(onCopyError.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(onCopied).not.toHaveBeenCalled();
    expect(copy).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea[readonly]")).toBeNull();
  });

  it("cleans the temporary textarea even if execCommand throws", async () => {
    const user = userEvent.setup();
    const onCopyError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: vi.fn(() => {
        throw new Error("not allowed");
      }),
    });
    render(
      <CopyButton value="demo-key" onCopyError={onCopyError}>
        Copy sample
      </CopyButton>,
    );
    await user.click(screen.getByRole("button", { name: "Copy sample" }));
    await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(1));
    expect(document.querySelector("textarea[readonly]")).toBeNull();
  });
});
