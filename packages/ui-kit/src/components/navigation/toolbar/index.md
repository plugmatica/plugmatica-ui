---
title: Toolbar
category: Navigation
description: An accessible declarative toolbar for workflow actions, toggles, groups and separators.
sidebar_position: 1
---

`Toolbar` exposes a props-first `items` model. Use it for frequently invoked actions in an editor, record view, or workspace. Definitions carry stable keys and display data; effects belong to `onAction`, `onToggleChange`, and `onGroupValueChange`. That division makes commands inspectable and prevents embedded application callbacks from being mistaken for portable configuration.

### When to use

Use Toolbar where a collection of related, frequently invoked commands belongs together: editor formatting, record actions, alignment or multi-select filters. Keep one group for one interaction intent; avoid presenting navigational links as toolbar actions. Use the standard Button for a single isolated action instead of creating a one-item toolbar.

### Model and behavior

- **`action`** delegates execution to `onAction` through the semantic `ActionButton`; a disabled action cannot execute.
- **`toggle`** receives its `pressed` state from the owner and notifies `onToggleChange`. Update owner state in that callback; Toolbar does not silently mutate controlled items.
- **`group`** has a stable `key` and choice keys unique within the group. `selectionType="multiple"` uses `string[]`; single selection uses `string`. Both are externally controlled via `value` and `onGroupValueChange`. A selected single choice may be cleared by clicking it again, yielding an empty string.
- **`separator`** visually distinguishes related commands. Every toolbar needs an accessible name such as `aria-label="Editor tools"`; every group should have `ariaLabel`, and icon-only controls must have meaningful accessible labels.
- `children` is an escape hatch for keyboard-accessible controls that the declarative model cannot represent; normal actions should use `items`.

The Toolbar retains its full width but can **wrap** controls in constrained containers instead of overflowing the page. Its component-owned group gap, separator geometry, border and focus ring are individually tokenized. Both the full and component-only stylesheet entrypoints use border-box sizing; focus outlines remain visible and are not hidden behind an overflow clip.

### Example: action dispatch

```tsx
<Toolbar
  aria-label="Record tools"
  items={[
    { type: "action", key: "refresh", label: "Refresh" },
    { type: "action", key: "export", label: "Export" },
  ]}
  onAction={(action) => runCommand(action.key)}
/>
```

`runCommand` above represents your own application handler; the live demos below use working local state instead of implying a server action. When supplying an actual handler, validate and authorize commands in your app.

### Examples

{{ src: "navigation/toolbar/demo/basic" title: "Actions and multiple selection" description: "Save/clear actions and a controlled multi-select format group with visible local state." }}
{{ src: "navigation/toolbar/demo/full" title: "Editor history and alignment" description: "Controlled undo/redo history, multiple formatting and single alignment choices, with a live preview." }}
{{ src: "navigation/toolbar/demo/states" title: "Toggle and disabled states" description: "Pin state, a working local notification counter and an unavailable locked action." }}

### Scoped token override

```css
.editor-tools {
  --pm-toolbar-group-gap: var(--pm-space-2);
  --pm-toolbar-item-focus-color: hsl(var(--pm-primary));
  --pm-toolbar-separator-margin-inline: var(--pm-space-2);
}
```

The defaults reuse foundation spacing, border and semantic focus colors. The numeric focus stacking index is a local technical relationship; it is not a design-density knob.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The Radix toolbar root manages roving focus. `Tab` enters/exits the toolbar; `Left`/`Right` navigate controls (respecting RTL). `Space`/`Enter` activate focused enabled controls.
- `aria-pressed` expresses toggle/group state; use explicit accessible group labels and keep visually distinguished disabled actions noninteractive.
- Toolbar may wrap on narrow viewports. Confirm the arrow-key order and focus ring with your actual application shell; the CSS fixture checks the geometry, not the full React/assistive-technology contract.

Long direct action and group-choice labels wrap rather than overflowing a narrow toolbar. The editor history example uses public Typography `weight`, `italic`, `underline` and `align` props; no utility classes are required for live formatting.
