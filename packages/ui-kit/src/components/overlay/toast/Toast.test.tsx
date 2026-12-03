import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Toast, ToastProvider, ToastViewport } from "./Toast";
import { AppToastProvider, useToast } from "./use-toast";
import userEvent from "@testing-library/user-event";
import * as React from "react";

describe("Toast Component", () => {
  it("renders title and description", () => {
    render(
      <ToastProvider>
        <Toast
          title="Toast Title"
          description="Toast Description"
          open={true}
        />
        <ToastViewport />
      </ToastProvider>,
    );

    expect(screen.getByText("Toast Title")).toBeInTheDocument();
    expect(screen.getByText("Toast Description")).toBeInTheDocument();
  });

  it("applies the public size contract to the toast surface", () => {
    render(
      <ToastProvider>
        <Toast title="Large toast" size="lg" open={true} />
        <ToastViewport />
      </ToastProvider>,
    );

    expect(
      screen.getByText("Large toast").closest("[data-slot=toast]"),
    ).toHaveAttribute("data-size", "lg");
  });

  it("renders actions", () => {
    render(
      <ToastProvider>
        <Toast
          title="Toast Title"
          actions={<button>Undo</button>}
          open={true}
        />
        <ToastViewport />
      </ToastProvider>,
    );

    expect(screen.getByText("Undo")).toBeInTheDocument();
  });
  it("preserves semantic variant and optional close state", () => {
    render(
      <ToastProvider>
        <Toast
          title="Critical"
          variant="destructive"
          closeButton={false}
          open={true}
        />
        <ToastViewport />
      </ToastProvider>,
    );
    const root = screen.getByText("Critical").closest("[data-slot=toast]");
    expect(root).toHaveAttribute("data-variant", "destructive");
    expect(root).toHaveAttribute("data-has-close", "false");
    expect(root).toHaveAttribute("data-has-icon", "false");
  });

  it("keeps the primary message and detailed content in separate layout rows", () => {
    render(
      <ToastProvider>
        <Toast
          title="Saved"
          description="Details"
          icon={<span data-testid="notice-icon" />}
          actions={<button>Review</button>}
          open={true}
        >
          <span>Extra context</span>
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    const title = screen.getByText("Saved");
    const root = title.closest("[data-slot=toast]");
    expect(root).toHaveAttribute("data-has-details", "true");
    expect(title.closest(".pm-toast-primary")).not.toBeNull();
    const details = screen.getByText("Details").closest(".pm-toast-details");
    expect(details).toContainElement(screen.getByText("Extra context"));
    expect(details).toContainElement(
      screen.getByRole("button", { name: "Review" }),
    );
    expect(root?.querySelector(".pm-toast-close")).not.toBeNull();
  });

  it("uses the description as the primary row without an empty details row", () => {
    render(
      <ToastProvider>
        <Toast description="Saved" closeButton={false} open={true} />
        <ToastViewport />
      </ToastProvider>,
    );
    const message = screen.getByText("Saved");
    const root = message.closest("[data-slot=toast]");
    expect(root).toHaveAttribute("data-has-details", "false");
    expect(message.closest(".pm-toast-primary")).not.toBeNull();
    expect(root?.querySelector(".pm-toast-details")).toBeNull();
    expect(root?.querySelector(".pm-toast-close")).toBeNull();
  });

  it("high-level provider creates, exposes and dismisses notifications", async () => {
    function Controls() {
      const { toast, dismiss, toasts } = useToast();
      return (
        <>
          <button
            onClick={() =>
              toast({ id: "notice-a", title: "Saved", duration: 0 })
            }
          >
            Notify
          </button>
          <button onClick={() => dismiss("notice-a")}>Dismiss</button>
          <span data-testid="count">{toasts.length}</span>
        </>
      );
    }
    const user = userEvent.setup();
    render(
      <AppToastProvider>
        <Controls />
      </AppToastProvider>,
    );
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    await user.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });
});
