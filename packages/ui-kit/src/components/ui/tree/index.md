---
title: Tree
category: Data Display
description: Accessible hierarchical treeview with selection and roving keyboard navigation.
sidebar_position: 1
---

Tree displays hierarchical data such as folders, categories, permissions, or nested resources while keeping one predictable keyboard-focus model.

### When to use

- For file explorers or directory structures.
- For nested resource/category navigation.
- For hierarchical selection where users need to understand parent-child relationships.

### State contract

- `selectedKeys` / `defaultSelectedKeys` pair with `onSelectedKeysChange`.
- `expandedKeys` / `defaultExpandedKeys` pair with `onExpandedKeysChange`.
- `treeData` is the single data-composition model; Tree does not also expose a compound-child API.
- Parent nodes expand/collapse by default. Set `allowParentSelection` when a parent is also a semantic selectable value.
- Use `TreeDataNode.ariaLabel` when a node title is rich React content and does not provide a reliable text alternative itself.

### Examples

{{ src: "ui/tree/demo/basic" title: "Basic Tree" description: "Controlled file selection and expansion with live state feedback." }}
{{ src: "ui/tree/demo/multiple" title: "Multiple selection" description: "Controlled multi-selection, locked nodes, and clearing selections." }}
{{ src: "ui/tree/demo/parent-selection" title: "Parent selection" description: "Optional selectable parent rows versus branch expansion." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

Tree implements the WAI-ARIA treeview interaction model rather than exposing every node as a separate tab stop:

- The root uses `role="tree"`; visible nodes use `role="treeitem"`, `aria-level`, `aria-posinset`, and `aria-setsize`.
- Only one visible item is in the page tab order at a time (roving `tabIndex`).
- `ArrowUp` / `ArrowDown` move through visible nodes; `Home` / `End` jump to the first/last visible node.
- In LTR, `ArrowRight` expands a closed parent and, when already expanded, moves to its first child; `ArrowLeft` collapses or navigates to its parent. In RTL these physical arrow directions are mirrored.
- A controlled selected node becomes the initial roving tab stop when it is visible. Disabled rows remain focusable for context, but cannot be selected or expanded.
- `Enter` / `Space` select selectable nodes; on non-selectable parents they toggle expansion.
- Multiple-selection mode exposes `aria-multiselectable` and each selectable node exposes `aria-selected`.
- Disabled nodes remain represented with `aria-disabled` but cannot be selected or expanded.

### Styling and implementation notes

Indentation uses the existing `--pm-tree-indent` / `--pm-tree-node-padding-x` component tokens. The inline `--pm-tree-node-level` value is derived from each node's runtime depth, **not** a fixed design size. Node keys must be unique. Use `aria-label` on the whole tree when more than one treeview appears on a page.
