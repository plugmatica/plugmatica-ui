---
title: Cascader
category: Data Input
description: Compact hierarchical selection with level-by-level keyboard navigation.
sidebar_position: 1
---

Cascader lets a user choose one leaf from a hierarchical option set without rendering several permanent Select controls. The committed value is the complete path of option keys.

### When to use

- When a choice naturally has several levels, such as region → site → area or category → subcategory.
- When the hierarchy is useful context but a permanently expanded Tree would consume too much space.
- Prefer TreeSelect when users need to browse a tree rather than progress deliberately through levels.

### Examples

{{ src: "ui/cascader/demo/basic" title: "Uncontrolled hierarchical selection" description: "Choose a leaf and see the complete committed path emitted by an uncontrolled Cascader." }}
{{ src: "ui/cascader/demo/controlled" title: "Externally controlled path" description: "Use buttons to reset or preset a controlled hierarchy while keeping the popup selection in sync." }}
{{ src: "ui/cascader/demo/disabled" title: "Lock and unlock selection" description: "Toggle disabled state and verify the popup cannot open while locked." }}
{{ src: "ui/cascader/demo/disabled-options" title: "Unavailable choices" description: "Select enabled options while unavailable choices remain visible and are skipped by keyboard navigation." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- Selection follows `value` / `defaultValue` / `onValueChange` and emits the complete path.
- Consumer-controlled changes update both the visible trigger label and the active hierarchy.
- Native button accessibility attributes such as `id`, `aria-describedby` and `aria-labelledby` are forwarded to the trigger.
- Component-owned placeholder text comes from the UI-kit locale unless the plugin supplies `placeholder`.
- Popup levels size to their content up to the token-driven maximum height rather than forcing a tall empty panel for short hierarchies. Menu widths use `--pm-cascader-menu-width`; overflowing levels can scroll horizontally within the constrained popover.

### Accessibility

The trigger exposes `aria-haspopup="listbox"` and `aria-expanded`. Each visible hierarchy level is a separately labelled listbox and each choice is an option. `aria-selected` reflects the **committed** path, not a transient hovered or keyboard-active option. The popup carries the trigger's RTL/LTR direction across the Radix portal boundary.

- `Arrow Up` / `Arrow Down` move between enabled options in the current level.
- `Home` / `End` move to the first or last enabled option.
- In LTR, `Arrow Right` opens a child level and `Arrow Left` returns to its parent. In RTL, these arrow keys reverse to follow visual inline direction.
- `Enter` / `Space` activate the focused choice.
- Disabled options remain visible but cannot receive an activation action.

This keyboard model is owned by the UI-kit so plugins do not need to recreate hierarchical selection behaviour.
