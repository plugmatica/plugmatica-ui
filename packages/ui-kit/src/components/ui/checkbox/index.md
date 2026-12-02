---
title: Checkbox
category: Data Input
description: Checkboxes allow users to select one or more items from a set.
sidebar_position: 1
---

Checkboxes support boolean selections and a mixed state, built on Radix UI with
UI Kit component tokens for size, colour, focus and disabled presentation.

### When to use

- Select multiple independent options (filters, notification preferences).
- Confirm acknowledgement (for example, agreement to a policy).
- Select all items while reflecting a partially selected group.

Use `label` to make the whole field row clickable. When rendering a standalone
checkbox without a label, supply `aria-label` or `aria-labelledby`. Prefer
`defaultChecked` for uncontrolled usage and `checked` + `onCheckedChange` for
controlled selection. The callback receives `boolean | "indeterminate"`;
do not assume it is always a boolean.

### Examples

{{ src: "ui/checkbox/demo/basic" title: "Standalone, accessible checkbox" description: "Controlled primitive mode with an accessible name and observable selection." }}
{{ src: "ui/checkbox/demo/with-label" title: "Label and description" description: "Uncontrolled notification preferences in field mode, with change feedback." }}
{{ src: "ui/checkbox/demo/states" title: "Select all and mixed state" description: "Interactive controlled checked, unchecked and indeterminate selection." }}
{{ src: "ui/checkbox/demo/disabled" title: "Disabled states" description: "Disabled unchecked, checked and indeterminate controls retain their states but do not respond to input." }}
{{ src: "ui/checkbox/demo/custom-indicator" title: "Custom indicator" description: "Replace the default check icon with token-sized custom content." }}

### API reference

<!-- AUTO_PROPS -->

### Layout and direction

The control aligns with the first line of its label, or with the first line of a description-only field. Long labels and descriptions wrap without stretching the indicator or centering it against the entire help-text block. The label keeps its normal text leading; adding help text does not move the control. This also works with `components.css` alone.

### Accessibility

- Field mode links the control to `label` and `description` through generated ARIA IDs, and allows the row to be clicked. The outer text is not a native input field.
- Standalone controls need an accessible name supplied by their consumer.
- Radix handles Space-key toggles and `aria-checked` (including `mixed`). The default check icon does not visually distinguish mixed from checked; use a state-aware custom `indicator` if that distinction is required for the product workflow.
- `disabled` prevents interaction; `aria-invalid="true"` activates the existing danger border/ring CSS. Use an associated error description when reporting validation failures.
- Consumer scopes can override `--pm-checkbox-size`, `--pm-checkbox-indicator-size`, and related `--pm-checkbox-*` tokens without editing component styles.

### Field labels and descriptions

A field with a numeric `0` label or description retains its semantic text and ARIA IDs. If a consumer supplies `aria-labelledby` or `aria-describedby`, those references are **combined** with the component-generated field IDs rather than replacing the field relationship.
