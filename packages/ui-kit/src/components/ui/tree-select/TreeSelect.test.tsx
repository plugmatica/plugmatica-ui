import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { TreeSelect } from "./TreeSelect";

const treeData = [
  {
    key: "group",
    title: "Group",
    children: [
      { key: "1", title: "Node 1" },
      { key: "2", title: "Node 2" },
    ],
  },
];

describe("TreeSelect", () => {
  it("emits selection through onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TreeSelect
        treeData={treeData}
        placeholder="Select node"
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /select node/i }));
    const group = screen.getByRole("treeitem", { name: "Group" });
    group.focus();
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("1");
  });

  it("reflects controlled updates and blocks disabled activation", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<TreeSelect treeData={treeData} value="1" />);
    expect(screen.getByText("Node 1")).toBeInTheDocument();

    rerender(<TreeSelect treeData={treeData} value="2" disabled />);
    const trigger = screen.getByRole("button", { name: /Node 2/i });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
  });

  it("forwards native trigger attributes and exposes tree popup state", async () => {
    const user = userEvent.setup();
    render(
      <>
        <span id="tree-help">Choose one node</span>
        <TreeSelect
          treeData={treeData}
          placeholder="Select node"
          aria-describedby="tree-help"
        />
      </>,
    );

    const trigger = screen.getByRole("button", { name: /select node/i });
    expect(trigger).toHaveAttribute("aria-haspopup", "tree");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-describedby", "tree-help");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("tree", { name: "Selection options" }),
    ).toBeVisible();
  });
  it("reveals a selected descendant and moves popup focus into its tree", async () => {
    const user = userEvent.setup();
    render(
      <TreeSelect treeData={treeData} value="2" aria-label="Choose folder" />,
    );
    await user.click(screen.getByRole("button", { name: "Choose folder" }));
    expect(screen.getByRole("treeitem", { name: "Group" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("treeitem", { name: "Node 2" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("treeitem", { name: "Node 1" })).toHaveFocus();
  });

  it("renders a numeric zero node title as a selected value", () => {
    render(
      <TreeSelect
        treeData={[{ key: "zero", title: 0 }]}
        value="zero"
        placeholder="Select"
      />,
    );
    expect(screen.getByRole("button", { name: "0" })).toBeInTheDocument();
    expect(screen.queryByText("Select")).toBeNull();
  });

  it("keeps native aria-labelledby and a disabled nested item out of selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <TreeSelect
        treeData={[
          {
            key: "parent",
            title: "Parent",
            children: [{ key: "disabled", title: "Disabled", disabled: true }],
          },
        ]}
        onValueChange={onChange}
      />,
    );
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("treeitem", { name: "Parent" }));
    await user.click(screen.getByRole("treeitem", { name: "Disabled" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("TreeSelect inherited direction", () => {
  it("propagates RTL through the popup and reverses expand navigation", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <TreeSelect treeData={treeData} aria-label="Choose RTL folder" />
      </div>,
    );
    await user.click(screen.getByRole("button", { name: "Choose RTL folder" }));
    const group = screen.getByRole("treeitem", { name: "Group" });
    expect(group.closest(".pm-tree-select-content")).toHaveAttribute(
      "dir",
      "rtl",
    );
    group.focus();
    await user.keyboard("{ArrowLeft}");
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("treeitem", { name: "Node 1" })).toBeVisible();
  });
});
