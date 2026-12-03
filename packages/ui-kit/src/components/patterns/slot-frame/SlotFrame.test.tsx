import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SlotFrame } from "./SlotFrame";

describe("SlotFrame", () => {
  it("does not allocate empty card body, actions, or footer chrome", () => {
    const { container } = render(
      <SlotFrame extension="demo.frame" title="Frame title" />,
    );
    expect(screen.getByText("Frame title")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="card-content"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-action"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull();
  });

  it("keeps owner body content while empty neighboring regions stay absent", () => {
    const { container } = render(
      <SlotFrame extension="demo.frame">Body content</SlotFrame>,
    );
    expect(screen.getByText("Body content")).toBeInTheDocument();
    expect(
      container.querySelector('[data-pm-extension-point="content"]'),
    ).not.toBeNull();
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull();
  });

  it("supports real header and footer actions without blank regions", async () => {
    const user = userEvent.setup();
    const onHeader = vi.fn(),
      onFooter = vi.fn();
    const { container } = render(
      <SlotFrame
        extension="demo.actions"
        title="Workbench"
        variant="outline"
        density="compact"
        dividers="both"
        headerActions={<button onClick={onHeader}>Refresh locally</button>}
        footerActions={<button onClick={onFooter}>Apply locally</button>}
        footer={<span>Host-only state</span>}
      >
        <p>Panel content</p>
      </SlotFrame>,
    );
    expect(container.querySelector('[data-density="compact"]')).not.toBeNull();
    expect(container.querySelector('[data-dividers="both"]')).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Refresh locally" }));
    await user.click(screen.getByRole("button", { name: "Apply locally" }));
    expect(onHeader).toHaveBeenCalledTimes(1);
    expect(onFooter).toHaveBeenCalledTimes(1);
  });

  it("keeps diagnostic labels decorative and supports caller classes", () => {
    const { container } = render(
      <SlotFrame
        extension="demo.debug"
        title="Diagnostics"
        debug
        debugLabel="Host slot A"
        frameClassName="local-frame"
        cardClassName="local-card"
      />,
    );
    expect(container.querySelector(".local-frame")).not.toBeNull();
    expect(container.querySelector(".local-card")).not.toBeNull();
    expect(
      container.querySelector('[data-slot="slot-frame-debug-label"]'),
    ).toHaveAttribute("aria-hidden", "true");
    expect(
      container.querySelector('[data-slot="slot-frame-debug-border"]'),
    ).toHaveAttribute("aria-hidden", "true");
  });
});
