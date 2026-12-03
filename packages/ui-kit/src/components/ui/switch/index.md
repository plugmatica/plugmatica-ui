---
title: Switch
category: Data Input
description: Binary toggle switch.
sidebar_position: 1
---

Switch is a Radix-backed binary control for independently enabling or disabling a setting. Use `checked` with `onCheckedChange` when the owning form or component needs to display or submit the choice; use `defaultChecked` for an uncontrolled setting. The track is a `button` with `role="switch"`, not a native checkbox.

### When to use

- For settings with two clear states that can change without additional choices.
- When a setting takes effect immediately, or is explicitly submitted by an owner form.
- Use Checkbox instead for accepting an agreement or selecting items in a collection.

### Examples

{{ src: "ui/switch/demo/basic" title: "Controlled binary setting" description: "Toggle an activity-summary setting and observe the owner's updated state in a local preview." }}
{{ src: "ui/switch/demo/primitive" title: "Bare switch with an accessible name" description: "Use aria-label when the control has no visual label; the adjacent status is not a label for the control." }}
{{ src: "ui/switch/demo/states" title: "Editable and disabled states" description: "Compare a working toggle with disabled-on and disabled-off examples; disabled controls cannot change." }}
{{ src: "ui/switch/demo/with-description" title: "Described setting in a local form" description: "Pair a switch label with screen-reader help, then preview an explicit owner-form submission without a backend." }}

### API reference

<!-- AUTO_PROPS -->

### Layout and direction

The track aligns with the first line of its label (or standalone description), without changing label leading or moving when help text wraps. In an RTL `dir` scope, the checked thumb moves to the inline-end, mirroring the LTR track; no direction-specific styling is required from consumers.

### Accessibility

- Radix provides keyboard focus, Space toggling and checked/disabled semantics. Include a descriptive visible `label` or provide `aria-label` / `aria-labelledby` for bare switches.
- The visible `description` is connected using `aria-describedby`, **not** included in the control's accessible name. Caller-provided `aria-describedby` references are retained alongside the visible description, and caller-provided naming overrides take precedence.
- Clicking the field text continues to activate the switch. Disabled controls stay inert. A description without a label still needs an accessible name from the caller.
- Track, thumb, colours, focus, opacity and motion use existing `--pm-switch-*`, `--pm-control-*` and shared tokens. Default track geometry is 36 × 20 px; customize through scoped tokens, not arbitrary local styling.
- All examples compose public UI Kit components and work with `@plugmatica/ui-kit/components.css` alone. Use `Form.Switch` for a standard form field, or `FormFieldWrapper` to retain Switch’s own inline label and description while binding its checked value to Form.
- Each example is a **local preview**. Toggling or submitting does not persist account settings, send email or alter the real application theme.
