import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Upload } from "./Upload";
import { Card } from "../../surfaces/card/Card";

describe("Upload", () => {
  it("renders the documented drag/drop surface by default", () => {
    render(<Upload />);
    expect(
      screen.getByRole("button", { name: /Drop files here or select files/i }),
    ).toHaveClass("pm-upload-dropzone");
  });

  it("uses the compact select trigger when dragAndDrop is disabled", () => {
    render(<Upload dragAndDrop={false} />);
    expect(
      screen.getByRole("button", { name: "Select files" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Drag and drop from your computer"),
    ).not.toBeInTheDocument();
  });

  it("supports controlled value updates and accessible file actions", () => {
    const { rerender } = render(
      <Upload value={[{ uid: "1", name: "one.txt", status: "ready" }]} />,
    );
    expect(screen.getByText("one.txt")).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();
    rerender(
      <Upload value={[{ uid: "2", name: "two.txt", status: "done" }]} />,
    );
    expect(screen.getByText("two.txt")).toBeInTheDocument();
    expect(screen.getByText("Complete")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remove two.txt" }),
    ).toBeInTheDocument();
  });

  it("selects dropped files but leaves transport ownership to the consumer", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Upload multiple onValueChange={onValueChange} />,
    );
    const file = new File(["hello"], "report.pdf", { type: "application/pdf" });
    fireEvent.drop(container.querySelector(".pm-upload")!, {
      dataTransfer: { files: [file], types: ["Files"] },
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    const next = onValueChange.mock.calls[0][0];
    expect(next[0]).toMatchObject({
      name: "report.pdf",
      status: "ready",
      file,
    });
  });

  it("keeps drag-active state stable across nested enter/leave events", () => {
    const { container } = render(<Upload />);
    const root = container.querySelector(".pm-upload")!;
    fireEvent.dragEnter(root, { dataTransfer: { types: ["Files"] } });
    fireEvent.dragEnter(root, { dataTransfer: { types: ["Files"] } });
    expect(root).toHaveAttribute("data-dragging", "true");
    fireEvent.dragLeave(root, { dataTransfer: { types: ["Files"] } });
    expect(root).toHaveAttribute("data-dragging", "true");
    fireEvent.dragLeave(root, { dataTransfer: { types: ["Files"] } });
    expect(root).not.toHaveAttribute("data-dragging");
  });

  it("rejects invalid type, size and count without creating a network side effect", () => {
    const onReject = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <Upload
        multiple
        accept=".pdf"
        maxSize={4}
        maxCount={1}
        onReject={onReject}
        onValueChange={onValueChange}
      />,
    );
    const root = container.querySelector(".pm-upload")!;
    fireEvent.drop(root, {
      dataTransfer: {
        types: ["Files"],
        files: [
          new File(["12345"], "too-large.pdf", { type: "application/pdf" }),
          new File(["x"], "wrong.txt", { type: "text/plain" }),
          new File(["x"], "good.pdf", { type: "application/pdf" }),
          new File(["x"], "extra.pdf", { type: "application/pdf" }),
        ],
      },
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toHaveLength(1);
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(
      onReject.mock.calls[0][0].map((item: { reason: string }) => item.reason),
    ).toEqual(expect.arrayContaining(["size", "accept", "count"]));
  });

  it("renders consumer-provided progress and cancel without owning upload transport", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <Upload
        value={[
          { uid: "1", name: "report.pdf", status: "uploading", progress: 42 },
        ]}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByText("Uploading")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: /report.pdf/i }),
    ).toHaveValue(42);
    await user.click(
      screen.getByRole("button", { name: /Cancel upload for report.pdf/i }),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("allows progress/error content to coexist in a multi-line file row", () => {
    render(
      <Upload
        value={[
          {
            uid: "1",
            name: "report.pdf",
            status: "error",
            error: "Connection failed",
          },
        ]}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Connection failed");
    expect(screen.getByText("Error")).toBeInTheDocument();
  });

  it("prevents trigger, drop, remove and cancel activation when disabled", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Upload
        disabled
        value={[{ uid: "1", name: "locked.txt", status: "ready" }]}
        onValueChange={onValueChange}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Drop files here or select files/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Remove locked.txt" }),
    ).toBeDisabled();
    fireEvent.drop(container.querySelector(".pm-upload")!, {
      dataTransfer: {
        types: ["Files"],
        files: [new File(["x"], "ignored.txt", { type: "text/plain" })],
      },
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
describe("Public custom upload surfaces", () => {
  it("activates an explicit Card button with click, Enter and Space, and removes it from tab order when disabled", async () => {
    const user = userEvent.setup();
    function Example({ disabled = false }: { disabled?: boolean }) {
      return (
        <Upload disabled={disabled}>
          <Card role="button" tabIndex={0} aria-label="Choose documents">
            Choose documents
          </Card>
        </Upload>
      );
    }
    const { container, rerender } = render(<Example />);
    const input =
      container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const click = vi.spyOn(input, "click").mockImplementation(() => undefined);
    const trigger = screen.getByRole("button", { name: "Choose documents" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(trigger);
    expect(click).toHaveBeenCalledTimes(3);
    rerender(<Example disabled />);
    const disabledTrigger = screen.getByRole("button", {
      name: "Choose documents",
    });
    expect(disabledTrigger).toHaveAttribute("aria-disabled", "true");
    expect(disabledTrigger).toHaveAttribute("tabindex", "-1");
    await user.click(disabledTrigger);
    fireEvent.keyDown(disabledTrigger, { key: "Enter" });
    expect(click).toHaveBeenCalledTimes(3);
    click.mockRestore();
  });
});

describe("component interaction regressions", () => {
  it("replaces a single uploaded file at maxCount one", () => {
    const { container } = render(<Upload maxCount={1} />);
    const input = container.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["a"], "first.txt")] },
    });
    fireEvent.change(input, {
      target: { files: [new File(["b"], "second.txt")] },
    });
    expect(screen.getByText("second.txt")).toBeInTheDocument();
    expect(screen.queryByText("first.txt")).toBeNull();
  });
  it("reports overflow rather than silently discarding single-file drops", () => {
    const onReject = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <Upload
        accept=".pdf"
        onReject={onReject}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.drop(container.querySelector(".pm-upload")!, {
      dataTransfer: {
        types: ["Files"],
        files: [
          new File(["x"], "invalid.txt", { type: "text/plain" }),
          new File(["good"], "good.pdf", { type: "application/pdf" }),
          new File(["extra"], "extra.pdf", { type: "application/pdf" }),
        ],
      },
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toHaveLength(1);
    expect(onValueChange.mock.calls[0][0][0].name).toBe("good.pdf");
    expect(
      onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason),
    ).toEqual(["accept", "count"]);
  });

  it("can replace a single file even when maxCount is already reached", () => {
    const { container } = render(
      <Upload maxCount={1} defaultValue={[{ uid: "old", name: "old.pdf" }]} />,
    );
    fireEvent.change(container.querySelector('input[type="file"]')!, {
      target: { files: [new File(["new"], "new.pdf")] },
    });
    expect(screen.getByText("new.pdf")).toBeInTheDocument();
    expect(screen.queryByText("old.pdf")).not.toBeInTheDocument();
  });
});
