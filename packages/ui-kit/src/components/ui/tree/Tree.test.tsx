import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { Tree } from "./Tree";

const treeData = [
  {
    key: "1",
    title: "Node 1",
    children: [
      { key: "1-1", title: "Node 1-1" },
      { key: "1-2", title: "Node 1-2" },
    ],
  },
  { key: "2", title: "Node 2" },
];

describe("Tree Component", () => {
  it("renders a named ARIA tree with treeitems", () => {
    render(<Tree treeData={treeData} />);
    expect(screen.getByRole("tree", { name: "Tree" })).toBeInTheDocument();
    expect(screen.getByRole("treeitem", { name: "Node 1" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("expands nodes with ArrowRight and moves to the first child", async () => {
    const user = userEvent.setup();
    render(<Tree treeData={treeData} />);
    const parent = screen.getByRole("treeitem", { name: "Node 1" });
    parent.focus();

    await user.keyboard("{ArrowRight}");
    expect(parent).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("treeitem", { name: "Node 1-1" }),
    ).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "Node 1-1" })).toHaveFocus();
  });

  it("supports roving ArrowUp/ArrowDown, Home, End and parent navigation", async () => {
    const user = userEvent.setup();
    render(<Tree treeData={treeData} defaultExpandAll />);
    const parent = screen.getByRole("treeitem", { name: "Node 1" });
    parent.focus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "Node 1-1" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "Node 1-2" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(parent).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("treeitem", { name: "Node 2" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(parent).toHaveFocus();
  });

  it("honours defaultExpandAll", () => {
    render(<Tree treeData={treeData} defaultExpandAll />);
    expect(
      screen.getByRole("treeitem", { name: "Node 1-1" }),
    ).toBeInTheDocument();
  });

  it("uses Enter/Space for semantic selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Tree
        treeData={[{ key: "1", title: "Node 1" }]}
        onSelectedKeysChange={onSelect}
      />,
    );

    const item = screen.getByRole("treeitem", { name: "Node 1" });
    item.focus();
    await user.keyboard(" ");
    expect(onSelect).toHaveBeenCalledWith(["1"]);
    expect(item).toHaveAttribute("aria-selected", "true");
  });

  it("does not mutate controlled selection internally", () => {
    const onSelect = vi.fn();
    render(
      <Tree
        treeData={[{ key: "1", title: "Node 1" }]}
        selectedKeys={[]}
        onSelectedKeysChange={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole("treeitem", { name: "Node 1" }));
    expect(onSelect).toHaveBeenCalledWith(["1"]);
    expect(screen.getByRole("treeitem", { name: "Node 1" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("supports multiple selection semantics", async () => {
    const user = userEvent.setup();
    render(<Tree treeData={treeData} multiple defaultExpandAll />);
    const tree = screen.getByRole("tree");
    expect(tree).toHaveAttribute("aria-multiselectable", "true");

    const first = screen.getByRole("treeitem", { name: "Node 1-1" });
    const second = screen.getByRole("treeitem", { name: "Node 1-2" });
    first.focus();
    await user.keyboard(" ");
    second.focus();
    await user.keyboard(" ");

    expect(first).toHaveAttribute("aria-selected", "true");
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("prevents disabled nodes from selection and expansion", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onExpand = vi.fn();
    render(
      <Tree
        treeData={[
          {
            key: "disabled",
            title: "Disabled",
            disabled: true,
            children: [{ key: "child", title: "Child" }],
          },
        ]}
        allowParentSelection
        onSelectedKeysChange={onSelect}
        onExpandedKeysChange={onExpand}
      />,
    );

    const item = screen.getByRole("treeitem", { name: "Disabled" });
    item.focus();
    await user.keyboard("{ArrowRight} ");
    await user.click(item);

    expect(onSelect).not.toHaveBeenCalled();
    expect(onExpand).not.toHaveBeenCalled();
    expect(item).toHaveAttribute("aria-disabled", "true");
  });

  it("uses ariaLabel for non-text node titles", () => {
    render(
      <Tree
        treeData={[
          {
            key: "rich",
            title: <span>Rich title</span>,
            ariaLabel: "Accessible rich node",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("treeitem", { name: "Accessible rich node" }),
    ).toBeInTheDocument();
  });
  it("mirrors branch navigation and collapsed chevron in RTL", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div dir="rtl">
        <Tree treeData={treeData} aria-label="RTL explorer" />
      </div>,
    );
    const parent = screen.getByRole("treeitem", { name: "Node 1" });
    parent.focus();
    await user.keyboard("{ArrowLeft}");
    expect(parent).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("treeitem", { name: "Node 1-1" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(parent).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(parent).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector(".pm-tree")).not.toBeNull();
  });

  it("initially roves to an already selected controlled visible treeitem", () => {
    render(
      <Tree treeData={treeData} selectedKeys={["1-2"]} defaultExpandAll />,
    );
    expect(screen.getByRole("treeitem", { name: "Node 1-2" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    expect(screen.getByRole("treeitem", { name: "Node 1" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("names numeric node titles without an extra ariaLabel", () => {
    render(<Tree treeData={[{ key: "zero", title: 0 }]} />);
    expect(screen.getByRole("treeitem", { name: "0" })).toBeInTheDocument();
  });
});
