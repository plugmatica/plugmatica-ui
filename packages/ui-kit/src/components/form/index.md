---
title: Form
category: Data Input
description: React Hook Form integration with accessible fields, deterministic async submission, validation summaries, and extension-aware multi-step workflows.
sidebar_position: 1
---

The Form system connects Plugmatica controls to **React Hook Form** while keeping labels, descriptions, validation messages, extension points, and actions consistent. `Form` and `Form.Wizard` are semantic by construction. Plugin code should use the public UI-kit components directly; extension participation is automatic and does not require choosing a separate semantic variant.

### When to use

- For plugin-owned data entry with validation, submission, reset, and shared field state.
- When multiple controls belong to one transaction or workflow step.
- Use `Form.Wizard` when the same transaction is intentionally split into validated steps.

### Extensibility

`Form` is the standard `form` semantic surface. Field/action regions are ordered extension collections, form submission/reset run as `form.submit` / `form.reset`, and semantic field wrappers expose `field.change` / `field.blur`. Extensions augment the owner form contract; they do not create a second form state engine.

### Canonical API

- `Form<TValues>` owns submission and the shared React Hook Form context.
- Use `Form.Fields` and `Form.Actions` for ordered owner/extension regions.
- Use `Form.Wizard<TValues>` with **only** `Form.Step stepKey="…"` for multi-step workflows. `stepKey` is the stable identity; position and field `name` are never used as step identity.
- Control a wizard with `currentStep` + `onCurrentStepChange`; the value is a `stepKey`, not an array index.
- Standalone controls keep their own `value` / `defaultValue` / value-change contract; RHF wrappers use `name` as the field identity and RHF as the state owner.

### Submission lifecycle

Form validates through React Hook Form before the owner submit operation runs. A valid submit enters the extension operation pipeline, then executes the owner `onSubmit` unless the operation is cancelled/replaced. Duplicate async submits are guarded. `form.formState.isSubmitting` is the canonical pending signal for action buttons. Set `resetOnSuccess` only when a completed submit should reset to the form's current defaults.

Extension validation failures expressed as `UiExtensionValidationError` are mapped back to RHF field errors. Owner failures appear in an alert and are reported through `onSubmitError` when supplied. The user can retry without losing values. Form-level errors registered with React Hook Form as `root` or `root.server` also appear in `Form.ErrorSummary` as plain text, rather than as links to nonexistent fields.

### Field wrapper callbacks and extension contributions

Public `Form.*` field wrappers preserve both the field ownership provided by React Hook Form and optional consumer callbacks. Native inputs call `onChange`/`onBlur` **after** forwarding the event through the form’s extension-aware lifecycle; value/checked controls similarly call `onValueChange` or `onCheckedChange`. A callback is observational: use `form.watch` or `useWatch` for the canonical value, rather than maintaining a second field state store. An external ref to a native or ref-enabled bound control is composed with RHF’s ref, preserving error focus. `Form.Select` also preserves additional trigger description IDs alongside the generated help and error IDs.

`FormFieldContribution` and `FormActionContribution` describe extension-owned render contributions in `FormExtensions.ts`; use the `Form.Fields`/`Form.Actions` regions rather than directly calling extension contribution render functions. `FormSubmissionContext` is internal to Form/Wizard and is not a second submission API.

### Field states and accessibility

Field wrappers associate labels, descriptions, required state, and validation messages with the actual interactive control. `required` enforces validation even if conflicting rules specify `required: false`; a `rules.required` constraint alone also marks the field as required. Custom controls can use the public `FormFieldWrapper` render prop; it merges custom child `aria-describedby` and `aria-labelledby` IDs with the generated label/description/error IDs. This includes compound controls such as Slider and Rate: the visible Form label is propagated through `aria-labelledby` rather than relying only on native `htmlFor`. Required validation uses the UI-kit locale catalogue by default. Use `disabled` when a control is unavailable; use `readOnly` only on controls that provide meaningful read-only semantics. `Form.ErrorSummary` is an optional presentation helper for long forms: it lists current validation errors and focuses the corresponding field when selected.

### Wizard navigation

Each direct child of `Form.Wizard` must be a `Form.Step` with a unique, nonempty `stepKey`; duplicate keys or unrelated child elements throw an explicit error rather than silently selecting the wrong step. Moving forward validates the current step's declared `validationFields`; invalid navigation focuses the first invalid field. Omitted `validationFields` validate registered fields; use an explicit empty array for a review-only step. Schema resolvers spanning future steps should always declare each step's fields. Moving backward does not revalidate. Extension hooks can cancel `next`, `previous`, `finish`, or `cancel`. The built-in progress indicator is the canonical Plugmatica `Stepper`, so wizard status semantics, responsive layout, and accessibility stay aligned with standalone step flows. Wizard navigation remains linear; external controlled state is the explicit mechanism for non-linear navigation.

A wizard uses the enclosing Form's `onSubmit` by default when Finish succeeds. Optional `onFinish` explicitly replaces that owner for wizard completion. Enter/native form submission goes through the active wizard step, so it cannot submit the form early. Failed owner operations are visible and retryable; pending navigation is guarded. Mount only one active wizard in each Form.

### Basic structure

```tsx
const form = useForm({ defaultValues: { name: "" } });

<Form form={form} onSubmit={save} extension="profile-form">
  <Form.ErrorSummary />
  <Form.Fields>
    <Form.Input name="name" label="Name" required />
  </Form.Fields>
  <Form.Actions>
    <Button type="submit" disabled={form.formState.isSubmitting}>
      Save
    </Button>
  </Form.Actions>
</Form>;
```

### End-to-end plugin recipes

Start with workspace creation, draft restore, or failure/retry. The remaining examples are focused references for field and layout contracts; they are not separate form architectures.

### Examples

{{ src: "form/demo/basic" title: "Typed form submit" description: "A complete form using the compound Form.Fields and Form.Actions regions." }}
{{ src: "form/demo/layout" title: "Horizontal layout" description: "Horizontal form layout for wider settings and administration surfaces." }}
{{ src: "form/demo/error-summary" title: "Validation summary and field focus" description: "Submit invalid values to populate the summary, jump back to the affected fields, then complete a successful save." }}
{{ src: "form/demo/server-error" title: "Form-wide server error and retry" description: "Simulate a service error in root.server, see its non-focusable summary message, and retry locally with the same draft." }}
{{ src: "form/demo/async-submit" title: "Pending, failure, retry and discard" description: "Simulate a failed save, retry, and establish a new reset baseline after success." }}
{{ src: "form/demo/field-states" title: "Disabled and read-only fields" description: "Compare read-only and disabled inputs, then inspect React Hook Form's submitted values." }}
{{ src: "form/demo/custom-field" title: "Custom field with validation" description: "Use FormFieldWrapper with a public Input and custom validation rules; see its linked error and success output." }}
{{ src: "form/demo/controlled-field" title: "Controlled field state" description: "Uses React Hook Form as the single owner of field state and observes the current value." }}
{{ src: "form/demo/wrapper-callbacks" title: "Form wrappers and consumer callbacks" description: "Observe native, select, and checked callbacks while React Hook Form continues to own validation and submitted values." }}
{{ src: "form/demo/controls" title: "Rich form controls" description: "Form wrappers connect Select, Checkbox, Switch, Radio, and Slider to the same form state." }}
{{ src: "form/demo/datetime" title: "Date and time fields" description: "Date, date-range, and time controls connected through Form wrappers. The higher-level wrappers keep complex picker values in React Hook Form state while preserving the picker component APIs." }}
{{ src: "form/demo/shared-context" title: "Shared form context" description: "Proves plugin-owned fields can consume the same react-hook-form context provided by UI-kit." }}
{{ src: "form/demo/wizard" title: "Create a plugin workspace" description: "Complete identity and team validation, inspect actual draft values, finish once, and restart from a clean draft." }}
{{ src: "form/demo/wizard-validation" title: "Validation, Enter, failed Finish and retry" description: "Empty fields block progress. Enter advances the current step. The first valid request fails and the next Finish retries the retained draft." }}
{{ src: "form/demo/wizard-controlled" title: "Save and restore a wizard draft" description: "The owner saves and restores both field values and the stable step key without making Next bypass validation." }}
{{ src: "form/demo/wizard-private" title: "Semantic wizard contribution" description: "Shows that Form.Wizard is semantic by construction and continues to expose its standard contribution topology." }}

Horizontal managed fields keep the label in its own column and the control, help text and validation messages together in the other column. In narrow forms, the label moves above the control. `Form.Actions` provides token-spaced, wrapping actions without additional layout styles.

### Accessibility

- Associate every control with a visible label or an equivalent accessible name.
- Validation messages and error summaries must identify the affected field and remain reachable by keyboard.
- Preserve logical DOM order when using layout helpers; visual placement must not create a different reading or focus order.
- Pending submission disables duplicate owner actions without removing status information from assistive technology.

### API reference

<!-- AUTO_PROPS -->

### Calendar dates and Date objects

`Form.DatePicker` keeps `Date` objects by default. For a date-only transport or
storage field, use `valueFormat="date-only"`; React Hook Form then stores a
`YYYY-MM-DD` string without a UTC conversion. Initialize an empty date-only field
with `""`. Opt into `clearable` to clear through the same `field.change` operation;
the empty value is `""` in date-only mode and `undefined` in Date mode. Selection,
clear and blur retain the form's extension hooks, validation and focus ownership.

{{ src: "form/demo/date-only" title: "Date-only form values" description: "Calendar dates remain strings in submitted form data; compare select, clear and reset behaviours." }}
