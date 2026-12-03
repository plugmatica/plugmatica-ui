---
title: Radio
category: Data Input
description: A selection component that allows users to pick a single option from a predefined set.
sidebar_position: 1
---

The `RadioGroup` component is used when users need to select exactly one option from a list of mutually exclusive choices. Unlike a Select dropdown, all options are visible at once, making it ideal for small sets of options.

### When to use

- When there are few options (typically 2-5) to choose from.
- When it's important for the user to see all available choices simultaneously.
- For simple binary choices (e.g., "Yes" or "No"), although a Switch may also be appropriate.

### API Highlights

- **Grouped State**: Always wrap `Radio` items in a `RadioGroup` for single-selection state and Radix keyboard navigation. Use `defaultValue` for uncontrolled forms or `value`/`onValueChange` for controlled state.
- **Labels & Descriptions**: A `label` names the radio, and a visible `description` is automatically connected through `aria-describedby`. An explicit `aria-describedby` is preserved and combined with the generated description ID.
- **Orientation**: The Radix `orientation` prop controls arrow-key navigation. The supplied `.pm-radio-group` layout is vertical; horizontal visual arrangement requires a consumer layout override, not just `orientation`.

Use `Stack` to arrange a group and its feedback. With `Form`, register the control through `Form.Radio` and read the validated values from `onSubmit`. A standalone named `RadioGroup` also supports native HTML form submission.

### Examples

{{ src: "ui/radio/demo/basic" title: "Form submission" description: "Use Form.Radio with typed form defaults and display the submitted selection locally." }}
{{ src: "ui/radio/demo/states" title: "Controlled and Disabled States" description: "Change a controlled choice, compare a permanently unavailable item, and toggle the whole group's disabled state." }}
{{ src: "ui/radio/demo/with-description" title: "Accessible help and RTL layout" description: "Combine external and visible help text, then switch a narrow example between LTR and RTL." }}

### API reference

<!-- AUTO_PROPS -->

### Layout and direction

The group inherits its host writing direction, including live direction changes. An explicit `dir` overrides the host. Radix receives the same direction, so physical horizontal arrow keys follow the visible order.

Each radio indicator aligns with the first line of its label (or standalone description). Multiline and translated labels retain their normal leading while the control stays centered on the first line, independent of help-text height.

### Accessibility

- Navigate between options using `Up`, `Down`, `Left`, and `Right` arrow keys.
- Selection is automatically announced by screen readers.
- Give the `RadioGroup` an accessible name with `aria-label` or `aria-labelledby`. Label individual `Radio` items too.
- Visible item descriptions are linked with `aria-describedby`; additional caller-supplied hint IDs remain linked.
- Disabled items cannot be selected, and a disabled group prevents changes. The demos do not persist preferences to a server.
- Adheres to the WAI-ARIA Radio Group pattern.
