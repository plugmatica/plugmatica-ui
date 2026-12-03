---
title: Date Picker
category: Data Input
description: Accessible date, date-range, and date-time picker controls.
sidebar_position: 1
---

Date Picker lets users select a single date, a date range, or a specific date and time. All semantic values use `value` / `defaultValue` / `onValueChange`; `DateTimePicker` reuses the validated `TimePicker` contract rather than maintaining a second time-selection implementation.

### When to use

- To select an appointment, due date, reservation range, or date/time value.
- In forms where a calendar view is safer than free-text date entry.
- Use `Calendar` instead when the task is scheduling or interacting with many events rather than choosing a form value.

### Examples

{{ src: "ui/date-picker/demo/basic" title: "Uncontrolled date selection" description: "Pick a date and see local onValueChange feedback without controlling the picker." }}
{{ src: "ui/date-picker/demo/controlled" title: "Controlled value and clearing" description: "Set a date from outside the picker, reset it and use the controlled clear action." }}
{{ src: "ui/date-picker/demo/range" title: "Two-month date range" description: "Choose both endpoints and watch the chronologically ordered local interval update." }}
{{ src: "ui/date-picker/demo/date-time" title: "Date and time with minute increments" description: "Change minuteStep between 15 and 30 minutes and select a local appointment." }}
{{ src: "ui/date-picker/demo/disabled" title: "Disabled interaction boundary" description: "Unlock and relock a date field while observing whether it can open." }}
{{ src: "ui/date-picker/demo/week-start" title: "Sunday- or Monday-first weeks" description: "Change the first weekday and explore Home/End keyboard navigation." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- `firstDayOfWeek` accepts `0` (Sunday) through `6` (Saturday) and defaults to the historical Sunday-first behaviour. Plugins should set it from their locale/domain policy when weekday order matters.
- Native button attributes are forwarded to each picker trigger, allowing normal form `id`, `aria-label`, and `aria-describedby` integration.
- Range selection is a two-click operation. The first click sets a temporary anchor; the second publishes chronologically ordered start/end dates through `onValueChange`, regardless of which day was picked first. `OK` closes the popup; it does not delay or commit the already-emitted controlled range.
- `DateTimePicker` retains the existing hour and minute when a different day is selected. Choosing a day with no previous value starts at **local midnight (00:00)**, not the current clock time. Changing either part normalizes hidden seconds/milliseconds to zero. `minuteStep` has the same validated contract as `TimePicker`; a valid off-step pre-existing time remains visible when the step changes.
- RangePicker keeps its two desktop calendar panels on adjacent months. Navigating either panel moves the pair together, so same-month ranges do not produce two duplicate month views. Both committed endpoints remain highlighted even when they fall in the same panel, and the complete committed interval is rendered as one continuous range band across the intervening days.

### Accessibility

- Triggers expose their open state and open a labelled dialog-style popover. The popup is portalled, but captures the trigger's LTR/RTL direction so keyboard movement, chevrons and range highlighting follow the visible grid.
- Tall popups scroll within Radix's available viewport height. The actual available popup width, not the outer browser width, bounds DatePicker and determines whether RangePicker month panels can fit side by side. Otherwise the panels wrap into a column, with confirmation reachable by scrolling. Trigger/calendar sizing explicitly uses border-box and the UI Kit font family, including when only `components.css` is loaded.
- Calendar days use a true `role="grid"` structure with row/column metadata and a single roving day tab stop.
- `ArrowLeft` / `ArrowRight` move visually by one day (reversed in RTL); `ArrowUp` / `ArrowDown` move by one week; `Home` / `End` move to the start/end of the configured week; `PageUp` / `PageDown` move by month.
- `Enter` / `Space` choose the focused day. Today uses `aria-current="date"`; the chosen day exposes pressed state.
- Month navigation has localised Previous month / Next month names.
- Disabled state blocks opening and closes an already-open picker.

### Clearing controlled values

Pass `onClear` to `DatePicker` to show an optional clear action. The owner resets
its controlled `value` to `undefined`; `onValueChange` continues to receive only
selected `Date` objects. The clear action is disabled for an empty or disabled
picker. `clearLabel` overrides the localized accessible label. Form users should
prefer `Form.DatePicker clearable`, which routes clearing through the form's
field-change operation. Date-time range filters can compose a `DateTimePicker`
with a separate semantic Button so each bound remains independently clearable.

### Local dates and forms

A `DatePicker` value is a JavaScript `Date` in **local calendar time**. Avoid serializing calendar-only values through `toISOString()` because UTC conversion may change the displayed day. Prefer the existing `Form.DatePicker valueFormat="date-only"` integration when the transport field must use `YYYY-MM-DD`; form validation, error text and clearing belong to that wrapper. For an hour/minute appointment choose `DateTimePicker`; it produces a local `Date` rather than a date-only string.

All examples on this page are local, self-contained demonstrations. They do not save values to a server. A standalone trigger should have a visible label (or `aria-label`), and its native `id`/`aria-describedby` props are passed to the trigger.
