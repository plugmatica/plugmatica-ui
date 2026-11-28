---
title: Time Picker
category: Data Input
description: Select-based controls for choosing time values and time ranges.
sidebar_position: 1
---

Time Picker lets users choose a single time or a start/end range while reusing the same accessible selection primitive and visual control contract as `Select`.

### When to use

- For scheduling appointments or events.
- To define operating hours or shifts.
- Whenever the available times can be represented as a regular minute increment.

### Examples

{{ src: "ui/time-picker/demo/basic" title: "Uncontrolled single time" description: "Choose a half-hour slot; the field owns its value and reports the last local change." }}
{{ src: "ui/time-picker/demo/controlled" title: "Controlled time and step changes" description: "Set/clear the owner-controlled value, switch 15/30-minute increments, and retain an existing off-step value." }}
{{ src: "ui/time-picker/demo/range" title: "Working hours and interval validation" description: "Set both endpoints, restore a standard shift, and see local start/end ordering feedback." }}
{{ src: "ui/time-picker/demo/disabled" title: "Disabled interaction boundaries" description: "Lock and unlock single/range fields; locked popups must not activate." }}
{{ src: "ui/time-picker/demo/responsive" title: "Narrow container layout" description: "A controlled range stacks its two fields within a narrow container without relying on viewport width." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- Time values follow `value` / `defaultValue` / `onValueChange`; ranges use the same vocabulary.
- `minuteStep` must be an integer divisor of 60 from 1 to 60. Invalid values throw a deterministic `RangeError` rather than being clamped or risking a generation loop.
- Times use **local 24-hour `HH:mm` strings**, without an implicit timezone or date. `minuteStep` controls the options offered for new selections, not the validity of an existing stored time. An existing canonical off-step value such as `09:10` remains an option and stays visible after switching to 15/30-minute steps.
- The range component does **not** silently reorder, clamp or reject start/end. The surrounding form or plugin should explicitly validate `start < end` (or a different domain-specific rule, including overnight shifts) and show feedback.
- A controlled empty string clears the visible selection; `onValueChange` is called when the user chooses a new item. In uncontrolled mode, `defaultValue` supplies the initial selection.
- Both components own selection state only; they do not persist data or impose scheduling/business rules.
- Native button/ARIA attributes on `TimePicker` are forwarded to the Select trigger so fields can provide `id`, `aria-label`, and `aria-describedby` without wrapper hacks.

### Accessibility

- `TimePicker` is built on the UI-kit `Select`, so the trigger exposes combobox semantics and the popup exposes listbox/option semantics. It captures its host's LTR/RTL direction (or the explicit native `dir` prop) and passes that direction into the portalled Select root; the listbox must not silently revert to the document's reading order when nested in an RTL panel.
- `Enter`, `Space`, and arrow-key behaviour, focus movement, selection announcements, and popup focus restoration come from the same Radix-backed Select contract used elsewhere in Plugmatica.
- Disabled state prevents the listbox from opening.
- Provide a visible form label or an accessible name through normal trigger attributes.
- `TimeRangePicker` responds to its own available width and stacks start/end controls when embedded in a compact region, rather than relying on the browser viewport width.
- The range's start/end triggers have independent accessible names (the localized defaults or the supplied two placeholders), even when the visual separator disappears. Provide an explicit name for a single standalone TimePicker using a visible `<label htmlFor>` or `aria-label`.
- Options are constrained to the select's available height and popper viewport. The two width-constrained stylesheet entrypoints (`styles.css` and `components.css`) preserve the same spacing/colour tokens.

### Combining with DatePicker

`DateTimePicker` composes the same `TimePicker` to select the time portion of a local `Date`. Select the calendar day first, then choose an offered time; changing `minuteStep` does not silently discard previously selected minutes. For form field labels and validation, use `Form.TimePicker` or `Form.TimeRangePicker`.
