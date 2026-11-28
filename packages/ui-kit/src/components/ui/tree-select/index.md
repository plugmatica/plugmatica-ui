---
title: Tree Select
category: Data Input
description: Compact selection backed by the canonical Plugmatica Tree interaction model.
sidebar_position: 1
---

TreeSelect combines the hierarchical browsing behaviour of `Tree` with a compact form-control trigger. Selection follows `value` / `defaultValue` / `onValueChange`.

### When to use

- When users need to choose one value from a hierarchy while conserving page space.
- When seeing and expanding the hierarchy is more useful than stepping through fixed levels.
- Prefer Cascader when the intended task is explicitly level-by-level selection.

### Examples

{{ src: "ui/tree-select/demo/basic" title: "Basic Tree Select" description: "Basic tree selection dropdown. Allows users to pick an item from a tree structure in a dropdown format." }}
{{ src: "ui/tree-select/demo/default-value" title: "Default value" description: "Uncontrolled nested defaultValue, automatically revealing its ancestor branch." }}
{{ src: "ui/tree-select/demo/parent-selection" title: "Parent selection" description: "Select a parent row and observe disabled descendant behavior." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- TreeSelect uses the UI-kit's canonical Tree component rather than maintaining a separate hierarchy interaction implementation.
- Parent nodes expand/collapse by default. Set `allowParentSelection` when a parent itself is a valid value.
- Native button accessibility attributes are forwarded to the trigger.
- The trigger uses the shared Plugmatica control tokens, so Input, Select, Cascader and TreeSelect remain one visual family across themes.

### Accessibility

The trigger exposes `aria-haspopup="tree"` and `aria-expanded`. The popup contains a labelled ARIA treeview with the same roving-focus keyboard contract as `Tree`:

- `Arrow Up` / `Arrow Down` move through visible nodes.
- `Arrow Right` expands a branch or enters its first child.
- `Arrow Left` collapses a branch or returns to its parent.
- `Home` / `End` move to the first or last visible node.
- `Enter` / `Space` select a selectable node.

The selected tree item closes the popup and updates the trigger value.

### Popup keyboard and layout

Opening the popup places focus on the tree's roving item; ArrowUp/ArrowDown navigate and Enter or Space selects. When `value` / `defaultValue` identifies a nested node, its ancestor branches open initially so it can be reached without expanding the entire tree manually. Popover focus returns to the trigger on close. Tree expansion directions mirror in RTL; the trigger and popup use logical text alignment and a viewport/Radix collision-height clamp. `aria-label`, `aria-labelledby`, and other native button attributes are forwarded to the trigger.

The trigger and panel use existing UI Kit control sizing, focus and popup tokens; `70vh` is a viewport geometry clamp rather than a new design default.
