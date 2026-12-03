---
title: Tabs
category: Navigation
description: An accessible, extension-aware set of mutually exclusive content panels.
sidebar_position: 1
---

`Tabs` renders a WAI-ARIA tab list and its corresponding panels. It owns both the Radix tab semantics and the tab presentation; consumers supply the ordered `items` array rather than composing their own triggers. Selection is **uncontrolled** with `defaultValue`, or **controlled** with `value` and `onValueChange`.

### When to use

Use tabs for a few related views within one context. Keep labels short and meaningful. Prefer navigation links for destinations that need a distinct URL, and a disclosure component when multiple sections must remain visible simultaneously.

### Orientation and layout

`orientation="horizontal"` is the default. Its list stays on one line and scrolls horizontally when the available width is insufficient. Previous/next scroll buttons and a **More tabs** menu appear only when tabs overflow. The arrows scroll without changing the selected panel; the menu lists all tabs with their selection and disabled state. Active or focused tabs are revealed inside the list, and native touch scrolling remains available. Tabs inherit host direction unless `dir` is explicit. The content panel stays outside the scrolling tab list.

`orientation="vertical"` places the list **beside** the content without application-specific `flex` classes. The vertical list can use either `solid` or `underline` styling; the underline indicator follows the logical inline-end edge in both LTR and RTL. Long labels wrap within the list rather than pushing the panel outside its container. The component-specific `--pm-tabs-vertical-gap` defaults to the shared spacing scale and supports a scoped override.

### Controlled selection

Use `value` and `onValueChange` as a pair. A controlled consumer is responsible for updating the value. The callback may return a promise, because contributed tabs route changes through the `tabs.change` semantic extension operation. `items` is the owner collection; a contributed tab can be placed around owner tabs through a stable extension identity. Local demo extensions do **not** persist data to a backend.

### Examples

{{ src: "navigation/tabs/demo/basic" title: "Basic (uncontrolled)" description: "A canonical account settings tab list using defaultValue and distinct content panels." }}
{{ src: "navigation/tabs/demo/variants" title: "Solid vs underline" description: "Compare two style contracts while preserving the same selection behavior." }}
{{ src: "navigation/tabs/demo/orientation" title: "Vertical orientation" description: "Automatic adjacent panel layout, RTL-compatible indicator edges and wrapping labels." }}
{{ src: "navigation/tabs/demo/controlled" title: "Controlled tabs" description: "Selection changes from both the tabs and an external button, with a visible value readout." }}
{{ src: "navigation/tabs/demo/private" title: "Contributed tab" description: "A locally simulated plugin contributes an ordered Audit tab through the semantic tabs surface." }}
{{ src: "navigation/tabs/demo/overflow" title: "Narrow horizontal overflow" description: "Toggle preview width and direction, scroll without selecting, or choose a tab from the overflow menu." }}

### Token customization

Keep primitive spacing and color semantics unchanged; use a scoped component alias for a local variation:

```css
.account-tabs {
  --pm-tabs-vertical-gap: var(--pm-space-6);
  --pm-tabs-trigger-padding-x: var(--pm-space-4);
}
```

`tabListAriaLabel` or `tabListAriaLabelledBy` provides the list's accessible name. `listClassName` and `contentClassName` remain available for unusual placement needs, but are not required for normal vertical layout. `variant` belongs on `Tabs`, not on an internal `TabsList` element.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The component follows the [WAI-ARIA Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).
- Use `Tab` to enter the tab list and `ArrowLeft`/`ArrowRight` (or `ArrowUp`/`ArrowDown` for vertical lists) to move between enabled tabs. Radix manages focus and selected state.
- Provide a descriptive accessible name for the list and avoid nested interactive widgets inside tab labels.
- Disabled tab items (`disabled: true`) are not selectable; do not assume hidden/inactive panels are mounted.
- When the host is narrow, tabs remain scrollable rather than wrapping into multiple rows. Validate focus visibility and touch/keyboard access in your actual app.

Tabs fills the available inline width even inside a start-aligned Stack. Use `Stack.width` for deliberately constrained previews. Trigger typography and border-box sizing are owned by Tabs in both published stylesheet entrypoints.
