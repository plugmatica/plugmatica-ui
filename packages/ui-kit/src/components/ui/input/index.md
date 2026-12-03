---
title: Input
category: Data Input
description: Inputs allow users to enter and edit text.
sidebar_position: 1
---

Inputs allow users to enter and edit text in forms and data entry flows.

`Input` uses shared UI Kit control tokens for size, colour, border, focus and spacing. It forwards native input attributes and refs. Provide a visible label (or an accessible name) and associate error/help text via `aria-describedby`.

Use `value` plus `onChange` for a controlled field or `defaultValue` for native uncontrolled editing. `invalid` sets `aria-invalid="true"`; an explicitly supplied `aria-invalid` takes precedence. Specialised PasswordInput, SearchInput, OtpInput and NumberInput have separate public value and interaction contracts below.

Use `Typography.Text as="label"` with `htmlFor` for visible labels, and a `Stack` for field spacing. Public icon-only `Button` actions and `Icon` affixes fit the reserved adornment slots without utility classes.

### When to use

- To collect short-form text such as names, emails, or IDs
- As part of forms, filters, or configuration panels
- When a simple, single-line text field is required

### Examples

{{ src: "ui/input/demo/basic" title: "Controlled text entry" description: "A labelled email field updates local React state and a live preview on each change." }}
{{ src: "ui/input/demo/sizes" title: "Size presets" description: "Compare small, medium and large native inputs with visible labels; editing behaviour stays the same." }}
{{ src: "ui/input/demo/invalid" title: "Validation and recovery" description: "Submit to show a local validation error, correct the address to clear the error, and observe an announced success state." }}
{{ src: "ui/input/demo/disabled" title: "Disabled versus read-only" description: "Toggle disabled editing while comparing the independent, focusable read-only value." }}
{{ src: "ui/input/demo/adornments" title: "Decorative affixes and interactive actions" description: "Labelled start/end actions clear a search or set a local example subdomain; prefixes and suffixes remain decorative." }}

#### Variants built on Input

The following inputs are **specialised variants built on top of `Input`**.
They share the same tokens, sizing, focus behavior, and accessibility guarantees.

#### PasswordInput — visibility without altering the value

`PasswordInput` accepts all native `Input` text-field props except `type` and `endAction`, which it owns. The reveal control is a real `type="button"`, so it never submits an enclosing form. It changes only the native input `type` (`password` / `text`): the value, validation, `onChange`, focusability and forwarded ref remain intact. Use a visible `Typography.Text as="label" htmlFor="…"` and an appropriate `autoComplete` value (`current-password` or `new-password`); never display a real secret in demo text or logs.

The toggle's accessible name is localized to **Show password** / **Hide password**; `aria-pressed` also tracks visibility. Supply `toggleLabel` for a custom _stable_ label (for example, "Password visibility"), with `aria-pressed` expressing the current state. Disabled inputs disable the reveal button; read-only inputs still allow revealing an existing value. The icon's 18px size maps to `--pm-indicator-5`, while input chrome uses the shared `--pm-input-*` foundation tokens.

{{ src: "ui/input/password/demo/basic" title: "Reveal and hide a typed password" description: "Labelled, parent-controlled new-password field; type text and activate the accessible eye button without changing its value." }}
{{ src: "ui/input/password/demo/disabled" title: "Disabled versus read-only password" description: "Contrast a fully locked field with a focusable read-only field whose reveal button still works; these are not equivalent states." }}

#### SearchInput — native input-change contract

`SearchInput` is a native `type="search"` field with a decorative search prefix and optional clear button. `value` / `onChange` makes it controlled; `defaultValue` makes it locally uncontrolled. By default, `clearable` is true, but the clear button only appears when a value exists. The default button name comes from `table.clearSearch`; override it via `clearLabel` when helpful. Label the input separately with `htmlFor`/`id` or `aria-label`.

The clear button updates the actual HTML input and dispatches a real bubbling **input** event. Consequently `onChange` receives a normal React change event (`target`, `currentTarget`, `nativeEvent` and event methods), not a fabricated object. It restores focus to the field after clearing. A controlled parent must set the new `value` in its `onChange` handler; `readOnly` and `disabled` prevent clearing. `clearable={false}` hides the action without disabling search typing. No external search request is sent by these demos.

{{ src: "ui/input/search/demo/basic" title: "Local search with clear" description: "Type to filter a real in-memory settings list; clear the search to restore all matches." }}
{{ src: "ui/input/search/demo/controlled" title: "Parent-controlled search and reset" description: "Set a preset or reset from the parent and compare change-event counts with the built-in clear action." }}

#### OtpInput — one semantic code, multiple cells

`OtpInput` uses `value` / `defaultValue` / `onValueChange` for the **complete string**, not `onChange` for individual cells. `length` defaults to six. Numeric mode accepts digits; `alphanumeric` accepts ASCII letters and digits, removing other pasted characters. `name` adds a **single hidden form field** holding the complete value; each visible cell has its own localized positional accessible name. Do not announce or persist real one-time codes in helper text or logs.

Tab must be able to leave and traverse the input group. Arrow Left/Right navigate in the visible writing direction, including RTL; Backspace deletes a character or moves to the previous cell. Clicking a later empty cell and entering a character fills the first gap rather than silently shifting the complete string. Typing or replacing a digit with the same value advances focus synchronously. Native multi-character input and paste fill subsequent cells; codes longer than `length` are truncated. Disabled codes are excluded from native form submission. Each cell gets the native Input focus styling; `.pm-otp` wraps when there isn't room, with widths set by `--pm-otp-cell-width` / `--pm-otp-cell-width-compact` and spacing by `--pm-otp-gap`.

{{ src: "ui/input/otp/demo/basic" title: "Uncontrolled verification code" description: "Enter or paste six digits, view only the completion count, and reset the locally owned value." }}
{{ src: "ui/input/otp/demo/controlled" title: "Parent-controlled OTP" description: "The parent can fill or clear the entire code; edits notify onValueChange." }}
{{ src: "ui/input/otp/demo/alphanumeric" title: "Eight-character invitation code" description: "Paste mixed letters, digits and punctuation; only valid alphanumeric characters remain." }}

#### Number Input

`NumberInput` is a numeric text field with token-sized increment/decrement actions. Give each instance an explicit accessible name (visible `<label>` or `aria-label`); independently label adjacent number fields. Pass `value` and `onValueChange` to control the value, or use `defaultValue` when the parent does not own it. Numeric `0` remains a valid value; `null` represents no numeric value.

`commitMode="commit"` (default) emits on blur, Enter, or step-button activation; `commitMode="change"` emits as the user types. Arrow Up/Down and wheel (when enabled) use the configured step/min/max. Native `onFocus`, `onBlur`, `onKeyDown`, and `onWheel` handlers are still called and do not replace the component's commit/step behavior; a caller may prevent a keyboard/wheel default to opt out of that input's action. A custom `parser` must yield a finite number: `NaN` and infinite values are not committed.

This is intentionally a text input with `inputMode="decimal"`, **not** an HTML digits-only `pattern` or a native `type="number"` spinbutton. A digits-only pattern would contradict fractional and signed values. Use `precision` to constrain rounding, `step` for increment size, `min`/`max` for clamping on commit, and `stepper={false}` to hide the buttons. Do not assume `onValueChange` represents a server save. The examples show local state only.

{{ src: "ui/input/number/demo/basic" title: "Basic numeric entry" description: "Edit a labelled numeric value and use its step buttons with a local preview." }}
{{ src: "ui/input/number/demo/sizes" title: "Sizes" description: "Sizes match the base Input component." }}
{{ src: "ui/input/number/demo/min-max" title: "Min / Max / Step" description: "Min/max clamping on blur and step buttons." }}
{{ src: "ui/input/number/demo/stepper-off" title: "No stepper controls" description: "Hide steppers and allow free typing." }}
{{ src: "ui/input/number/demo/controlled" title: "Controlled" description: "Controlled usage with external state." }}
{{ src: "ui/input/number/demo/precision" title: "Precision" description: "Control rounding/stepping precision to avoid floating point artifacts like 0.30000000004." }}
{{ src: "ui/input/number/demo/commit-mode" title: "Change versus commit events" description: "Compare two separately controlled values and see when each public callback runs." }}

### Adornments and actions

`prefix` and `suffix` are decorative (`aria-hidden`) and sit at the logical inline start/end (including RTL); always provide a meaningful field label independently. `startAction` and `endAction` accept interactive content whose accessible name, disabled state and event handling are controlled by the caller. `wrapperClassName` applies to the wrapper only when an adornment exists; `className` and `style` target the native input.

Adornment padding reserves an action slot, not the intrinsic width of arbitrarily long suffix text. Keep inline text suffixes short or use a separate labelled unit/domain to avoid overlap in narrow containers. These examples only change local React state and do not search a backend or update DNS.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The component forwards all native `<input>` attributes.
- Use `aria-invalid` (or the `invalid` prop) to indicate validation errors.
- Associate error messages using `aria-describedby`.
- Ensure a visible label is provided externally, or supply an accessible name (`aria-label`) when used without a label.
