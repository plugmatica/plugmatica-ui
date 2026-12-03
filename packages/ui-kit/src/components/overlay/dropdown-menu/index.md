---
title: DropdownMenu
category: Overlays
description: Accessible keyboard-navigable action menus built on Radix Dropdown Menu.
sidebar_position: 1
---

### When to use

Use `DropdownMenu` for command and action lists. It owns menu semantics, roving focus, arrow-key navigation, typeahead, dismissal, focus restoration, disabled-item behaviour, and nested submenus. Use `Popover` instead when the overlay contains arbitrary controls or richer content that is not a menu.

`DropdownMenuItem` supports `destructive` for irreversible/dangerous commands and `inset` for alignment with check/radio indicators. `DropdownMenuShortcut` is presentational metadata; keyboard shortcut registration remains the application's responsibility.

Direct SVG icons inside menu items are normalized to the menu icon token (16px by default), so plugin-provided Lucide icon `size` values cannot make individual menu rows visually inconsistent.

### Examples

{{ src: "overlay/dropdown-menu/demo/basic" title: "Action Menu" description: "Invoke real local View, Edit and Delete actions with icon and shortcut metadata; demonstrate a destructive item." }}
{{ src: "overlay/dropdown-menu/demo/selection" title: "Checkbox and Radio Items" description: "Observe controlled independent checkbox and mutually exclusive radio selection outside the menu." }}
{{ src: "overlay/dropdown-menu/demo/submenu" title: "Nested Menu" description: "Assign a sample customer locally to a person or a nested team using menu/submenu selection." }}

### Height, viewport constraints and tokens

Menu content is portaled and collision-aware. Its width is clamped to Radix’s available width as well as the viewport safe insets; item minimum heights include their padding without preflight, and long labels wrap. It is clamped to Radix's available height (with a viewport fallback) and scrolls when there are many actions; avoid putting arbitrary form controls in the menu. Long shortcuts and labels should be tested at narrow widths and at high zoom. The inset and check/radio indicator use logical inline positioning, and the submenu chevron reverses in RTL direction.

Govern spacing and presentation with `--pm-dropdown-menu-viewport-inset`, `--pm-dropdown-menu-shortcut-space`, `--pm-dropdown-menu-line-height`, and the existing `--pm-dropdown-menu-*` size, colour and z-index tokens. Override these on a scoped ancestor for local adaptation; component defaults keep the original shared primitives. `sideOffset` and `collisionPadding` remain Radix positioning inputs in pixels, not CSS visual tokens.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

The primitives use the WAI-ARIA menu interaction model supplied by Radix. Items are navigated with arrow keys and typeahead, disabled items are skipped, `Escape` dismisses the menu, and focus returns to the trigger. A checkbox or radio item is controlled with `checked` / `onCheckedChange` or `value` / `onValueChange`; menu selection alone does not update application data. Do not put form fields or arbitrary application panels inside a dropdown menu; use `Popover`, `Dialog`, or `Sheet` for those surfaces.
