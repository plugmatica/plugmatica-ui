---
title: Command
category: Navigation
description: Accessible, keyboard-driven interface for searching and triggering actions.
sidebar_position: 1
---

The `Command` component is an accessible, keyboard-driven interface for searching and triggering actions within the application. It provides a central hub for navigation, command execution, and global search.

### When to use

- For global navigation and command execution (e.g. ⌘K menu).
- To provide a quick search interface for large sets of items.
- When you want to provide power-user functionality with keyboard shortcuts.

### Examples

{{ src: "ui/command/demo/basic" title: "Grouped inline actions" description: "Search actions grouped by purpose, choose one and see local selection feedback; destructive commands are illustrative only." }}
{{ src: "ui/command/demo/dialog" title: "Accessible command dialog" description: "Open with a button or Ctrl/⌘+K, select an item to close, and inspect the last chosen command." }}
{{ src: "ui/command/demo/async" title: "Simulated async search" description: "Debounced-looking local sample results, cancelled stale updates, loading feedback and observable selection; no network request." }}
{{ src: "ui/command/demo/custom-filter" title: "Prefix-only search" description: "Compare an explicit starts-with filter against cmdk defaults, with a local selection result." }}

### API reference

<!-- AUTO_PROPS -->

#### Command

The root component that wraps the command palette. It accepts all `cmdk` props.

#### CommandInput

The input field for searching and filtering commands. It is visually integrated into the command surface rather than rendering as a second standalone bordered input.

| Prop      | Type      | Default | Description                          |
| :-------- | :-------- | :------ | :----------------------------------- |
| `loading` | `boolean` | `false` | Whether to show a loading indicator. |

#### CommandList

The scrollable result list. Persistent/docked command surfaces can set `fill` to consume the available flex height instead of the normal 300px popover/dialog maximum.

| Prop   | Type      | Default | Description                                                |
| :----- | :-------- | :------ | :--------------------------------------------------------- |
| `fill` | `boolean` | `false` | Fill available height; intended for persistent side rails. |

#### CommandItem

Individual interactive rows within the list.

| Prop       | Type                    | Default     | Description                        |
| :--------- | :---------------------- | :---------- | :--------------------------------- |
| `shortcut` | `string`                | -           | Keyboard shortcut hint to display. |
| `variant`  | `"default" \| "danger"` | `"default"` | Visual variant of the item.        |

### Accessibility

- Full keyboard support for navigation (Arrows), selection (Enter), and closing (Escape).
- Correct ARIA attributes and roving keyboard selection are provided by `cmdk`.
- Focus management handled within `CommandDialog`.

### Plugmatica defaults

When using the prop-driven API, the search placeholder and empty-result message come from the UI-kit locale unless explicitly overridden. Command rows are lightweight cmdk options with their own typography, padding and semantic colours. They do not create Button instances or register semantic extension actions.

### Keyboard, layout and token mapping

`Command` keeps cmdk's Arrow/Enter keyboard and disabled-item semantics. In prop-driven mode, supply stable IDs and `onSelect` callbacks on each actionable item; a label without an action is only a showcase. `CommandDialog` uses the Dialog accessibility contract, including a screen-reader-only title when no visible title is supplied. The Ctrl/⌘+K shortcut in the demo is **consumer code**, not a global library listener.

`CommandList fill` is reserved for persistent/docked surfaces. The normal list retains its 300px default but clamps to available viewport height in short viewports. Shortcut alignment uses logical inline margins, so it works in LTR and RTL. `--pm-command-empty-*`, `--pm-command-group-padding`, `--pm-command-shortcut-*` and `--pm-command-footer-*` are scoped component aliases for existing defaults. Rows grow with their content and retain visible shortcuts. Standalone commands can be composed inside Card; searchable Select shares the cmdk interaction engine but owns its option presentation.

**Acceptance boundary:** native compiled-source CSS checks are not mounted cmdk/React/keyboard navigation, modal focus management or screen-reader testing. Those checks, package builds and live docs remain open.
