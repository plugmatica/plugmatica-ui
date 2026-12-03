import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AlignmentDemo from "./demo/alignment";
import BasicDemo from "./demo/basic";
import ConstrainedDemo from "./demo/constrained";
import HorizontalDemo from "./demo/horizontal";
import NestedDemo from "./demo/nested";

describe("Stack documentation examples", () => {
  it("keeps ordinary link actions start-aligned and supports opt-in width", () => {
    render(<BasicDemo />);
    const natural = screen.getByRole("link", {
      name: "See full-width example",
    });
    const fullWidth = screen.getByRole("link", {
      name: "Explicit full-width action",
    });
    const stretched = screen.getByRole("link", {
      name: "Return to content-sized example",
    });
    expect(natural).toHaveAttribute("href", "#stack-stretch-example");
    expect(natural.closest(".pm-stack")).toHaveAttribute("data-align", "start");
    expect(natural).not.toHaveAttribute("data-full-width");
    expect(fullWidth.closest(".pm-stack")).toHaveAttribute(
      "data-align",
      "start",
    );
    expect(fullWidth).toHaveAttribute("data-full-width");
    expect(stretched.closest(".pm-stack")).toHaveAttribute(
      "data-align",
      "stretch",
    );
    const local = screen.getByRole("link", {
      name: "Content-sized action in a row",
    });
    expect(local.closest(".pm-stack")).toHaveAttribute("data-direction", "row");
    expect(local.closest(".pm-stack")).toHaveAttribute("data-align", "start");
  });

  it("toggles HStack wrapping and announces the new behavior", () => {
    const { container } = render(<HorizontalDemo />);
    const filters = screen.getByText("Payments").closest(".pm-stack");
    expect(filters).toHaveAttribute("data-wrap", "wrap");
    fireEvent.click(screen.getByRole("button", { name: "Disable wrapping" }));
    expect(screen.getByText("Payments").closest(".pm-stack")).toHaveAttribute(
      "data-wrap",
      "nowrap",
    );
    expect(container.querySelector(".pm-scroll-area")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "row scrolls horizontally",
    );
    fireEvent.click(screen.getByRole("button", { name: "Enable wrapping" }));
    expect(screen.getByText("Payments").closest(".pm-stack")).toHaveAttribute(
      "data-wrap",
      "wrap",
    );
    expect(container.querySelector("[aria-pressed=true]")).toBeInTheDocument();
  });

  it("lets developers change align and justify independently", async () => {
    const { container } = render(<AlignmentDemo />);
    fireEvent.click(
      screen.getByRole("combobox", { name: "Cross axis (align)" }),
    );
    fireEvent.click(await screen.findByRole("option", { name: "baseline" }));
    fireEvent.click(
      screen.getByRole("combobox", { name: "Main axis (justify)" }),
    );
    fireEvent.click(await screen.findByRole("option", { name: "evenly" }));
    expect(
      container.querySelector('[data-align="baseline"][data-justify="evenly"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent('justify="evenly"');
  });

  it("reveals the complete identifier and supports dismissing it", () => {
    render(<ConstrainedDemo />);
    const inspect = screen.getByRole("button", { name: "Inspect" });
    expect(inspect).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(inspect);
    expect(
      screen.getByRole("button", { name: "Hide details" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Complete identifier")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.getByText("Complete identifier")).not.toBeVisible();
  });

  it("saves and discards a nested Switch-based local settings draft", () => {
    render(<NestedDemo />);
    const search = screen.getByRole("switch", { name: "Search indexing" });
    const save = screen.getByRole("button", { name: "Save locally" });
    const discard = screen.getByRole("button", { name: "Discard" });
    expect(save).toBeDisabled();
    fireEvent.click(search);
    expect(save).toBeEnabled();
    fireEvent.click(discard);
    expect(search).not.toBeChecked();
    fireEvent.click(search);
    fireEvent.click(save);
    expect(save).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(
      "saved in this preview",
    );
  });
});
