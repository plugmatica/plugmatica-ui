---
title: Textarea
category: Data Input
description: A multi-line text input component for long-form content.
sidebar_position: 1
---

`Textarea` provides native multi-line editing with design-system sizing, invalid and focus styling, optional character counting and content-driven height. It remains a native `<textarea>` so built-in keyboard editing, selection, required fields, `readOnly`, `disabled` and form submission continue to work.

### When to use

Use it for messages, descriptions, comments and other multi-line plain text. Always provide a visible, associated native `<label>`; `Textarea` does **not** have a `label` prop.

Use `Typography.Text as="label"`, `Stack` and `Form` for labelled editors and local form submission without presentation overrides. The editing font uses the same font family token as Input.

### Examples

{{ src: "ui/textarea/demo/basic" title: "Controlled Message and Local Preview" description: "A labelled, required textarea with controlled value and a working local preview on submit; no server submission occurs." }}
{{ src: "ui/textarea/demo/smart" title: "Character Limit and Auto-resize" description: "Count characters while typing in one field, and grow another field between two and six rows as lines are added." }}
{{ src: "ui/textarea/demo/invalid" title: "Minimum-length Validation and Recovery" description: "Blur a short value to expose native invalid styling and a linked minimum-length message, then edit it until the error clears." }}
{{ src: "ui/textarea/demo/sizes" title: "Small, Medium and Large" description: "Compare all three size presets with individual labels, editable content and different visible row counts." }}

### Behaviour and API notes

- `size="sm" | "md" | "lg"` changes padding, font and min-height via governed tokens; `rows` is still native.
- `value`/`onChange` provide controlled editing; `defaultValue` provides initial uncontrolled content. Do not pass both.
- `showCount` renders the current length and optional `maxLength`; the counter appears below the editing area at the logical inline end, so it cannot cover text, scrollbars or the resize handle. It is linked to the field with `aria-describedby`. This is **not** a live-announced countdown. Consumers needing ongoing announcements can supply a separate appropriately throttled live region.
- `minLength` uses native form semantics and also displays a translated minimum-length message **after blur**, only for non-empty values below the limit. The message is linked using `aria-describedby` and announced as an alert. Empty/required validation is a separate native constraint; `invalid` applies invalid styling but does not automatically create an error message.
- Existing caller-provided `aria-describedby` IDs are preserved alongside the generated counter and minimum-length message IDs. If providing an external error, give it its own ID and include that ID in `aria-describedby`.
- `autoResize` calculates content height from measured line-height, padding and borders, clamped by `minRows`/`maxRows`. These row bounds take precedence over the normal size preset minimum. Avoid overriding the field height with inline styles when using `autoResize`. The field remeasures on content and container-width changes and scrolls vertically at the maximum. It disables manual resizing while active; turning it off restores native manual resizing without leaving behind the measured height.
- `disabled`, `readOnly`, `required`, `name`, `placeholder`, `id`, `ref` and native ARIA attributes pass through to the textarea.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

Associate the textarea with a visible `<label htmlFor={id}>`. Describe constraints before the field using a help element and reference its `id` through `aria-describedby`. Character counts and generated minimum-length feedback are automatically included in this description without deleting external help references. Native keyboard editing and focus indicators remain available in light and dark themes.
