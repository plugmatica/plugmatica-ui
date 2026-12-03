import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Cascader } from "./Cascader";

const options = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      { value: "hangzhou", label: "Hangzhou" },
      { value: "disabled-city", label: "Disabled city", disabled: true },
      { value: "ningbo", label: "Ningbo" },
    ],
  },
];

describe("Cascader", () => {
  it("emits a complete semantic path through onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Cascader
        options={options}
        placeholder="Select city"
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /select city/i }));
    await user.click(screen.getByRole("option", { name: "Zhejiang" }));
    await user.click(screen.getByRole("option", { name: "Hangzhou" }));

    expect(onValueChange).toHaveBeenCalledWith(["zhejiang", "hangzhou"]);
  });

  it("supports hierarchical listbox keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<Cascader options={options} placeholder="Select city" />);

    await user.click(screen.getByRole("button", { name: /select city/i }));
    const province = screen.getByRole("option", { name: "Zhejiang" });
    expect(province).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    const hangzhou = screen.getByRole("option", { name: "Hangzhou" });
    expect(hangzhou).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "Ningbo" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(province).toHaveFocus();
  });

  it("reflects controlled value updates", () => {
    const { rerender } = render(
      <Cascader options={options} value={[]} placeholder="Select city" />,
    );

    expect(screen.getByText("Select city")).toBeInTheDocument();
    rerender(<Cascader options={options} value={["zhejiang", "hangzhou"]} />);
    expect(screen.getByText("Zhejiang / Hangzhou")).toBeInTheDocument();
  });

  it("forwards native trigger accessibility attributes", () => {
    render(
      <>
        <span id="city-help">Choose a delivery city</span>
        <Cascader
          options={options}
          placeholder="Select city"
          aria-describedby="city-help"
        />
      </>,
    );

    expect(
      screen.getByRole("button", { name: /select city/i }),
    ).toHaveAttribute("aria-describedby", "city-help");
  });

  it("prevents opening when disabled", async () => {
    const user = userEvent.setup();
    render(<Cascader options={options} disabled placeholder="Select city" />);

    const trigger = screen.getByRole("button", { name: /select city/i });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(
      screen.queryByRole("option", { name: "Zhejiang" }),
    ).not.toBeInTheDocument();
  });
});

describe("Cascader RTL portal and selection regressions", () => {
  it("carries an embedded RTL direction into the portal and reverses drill-down keys", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Cascader options={options} defaultValue={["zhejiang", "hangzhou"]} />
      </div>,
    );
    await user.click(
      screen.getByRole("button", { name: /Zhejiang \/ Hangzhou/i }),
    );
    const province = screen.getByRole("option", { name: "Zhejiang" });
    expect(province.closest("[dir]")).toHaveAttribute("dir", "rtl");
    expect(province).toHaveAttribute("aria-selected", "true");
    province.focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("option", { name: "Hangzhou" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(province).toHaveFocus();
  });

  it("keeps transient keyboard focus separate from the committed aria-selected path", async () => {
    const user = userEvent.setup();
    render(<Cascader options={options} value={["zhejiang", "hangzhou"]} />);
    await user.click(
      screen.getByRole("button", { name: /Zhejiang \/ Hangzhou/i }),
    );
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("option", { name: "Ningbo" })).toHaveFocus();
    expect(screen.getByRole("option", { name: "Ningbo" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(screen.getByRole("option", { name: "Hangzhou" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
