---
title: SettingsSection
category: Surfaces
description: One semantic, independently saved group of plugin settings.
sidebar_position: 3
---

SettingsSection is the canonical boundary for one independently saved group of plugin settings. It reuses Card for its appearance and exposes `save` and `reset` operations for the platform. It does not own field state, persistence or a second form engine.

### When to use

- When a group of preferences has its own save/reset transaction boundary.
- When settings contributions need a stable semantic owner and ordered action region.
- Use `Card` for display-only configuration summaries and `Panel` for content whose primary lifecycle is open/close.

### Extensibility

`SettingsSection` is the standard `settings_section` surface. Content and actions participate in the section's extension regions. An explicit `actions` array provides stable, ordered local action keys for third-party placement, while Save and Reset continue to execute through `settings_section.save` and `settings_section.reset`. Field state and persistence remain owned by the surrounding feature/Form.

Use Card for display-only content. Use Panel for contextual content that can open and close. Use SettingsSection when a group has its own save/reset lifecycle or settings contribution points.

For form-backed settings, place **one SettingsSection inside one Form** per independent transaction. Pass `validate={() => form.trigger(undefined, { shouldFocus: true })}`, `dirty={form.formState.isDirty}`, and owner callbacks. Successful saves should call `form.reset(savedValues)` to establish the new baseline. Native Enter submission uses the section's save path too. Do not put a wizard and a save-owning SettingsSection in the same Form.

Pending save/reset operations disable every structured footer action and reject duplicate invocation. Custom owner actions are also single-flight; their failures use the same `onError`/alert path. Validation failure prevents save. Owner failures appear as an alert and may be observed with `onError`; the draft remains with its owner for retry. External `pending` and `disabled` states can also disable actions. Custom actions dispatch to the owner's `onAction`; they do not automatically call save/reset. With no actions or action contributions, the section renders no footer.

### Ordered actions (recommended)

Declare every visible footer action in its exact DOM/visual order. `save` and
`reset` receive UI Kit translations and styling, use the existing section
operations and validation, and appear **only if explicitly declared** when an
ordered array is supplied. Custom actions require a label and dispatch to
`onAction`; they can appear before, after, or between the standard actions.

```tsx
<SettingsSection
  extension="integration.connection"
  dirty={form.formState.isDirty}
  validate={() => form.trigger(undefined, { shouldFocus: true })}
  onSave={saveConnection}
  onReset={resetConnection}
  actions={[
    { key: "reset" },
    { key: "test", label: "Test connection", variant: "outlined" },
    { key: "save" },
    { key: "history", label: "View history", variant: "text" },
  ]}
  onAction={({ key }) => {
    if (key === "test") return testConnection();
    if (key === "history") return showHistory();
  }}
>
  <Form.Fields>{/* Owner fields */}</Form.Fields>
</SettingsSection>
```

Each key is a stable action identity; moving a button does not rename its
extension. Hidden actions retain structural anchors for third-party placement.
When a Form submits natively, the section still invokes the save lifecycle
through `onSave` even if no Save footer action is present. No action is
created from a callback in explicit array mode.

**Existing consumers:** The earlier `actions={<Button>...</Button>}` JSX input
is still supported, and `onSave`/`onReset` continue to add their traditional
footer buttons **only in that legacy mode**. That compatibility path is
not the recommended new authoring API. For compatibility, an empty JSX
array with save/reset callbacks and no custom `onAction` is still considered
legacy input rather than hiding those operations. Non-button controls can use
`actionContent` after the ordered collection. The old render-based `actions`
extension region remains available; contributors using ordered placement must
publish an action contribution with a stable `key` and `placement` anchor.

`SettingsSection` is semantic by construction. Implementation-only settings layout should use presentational primitives rather than suppressing the semantic surface.

## Examples

{{ src: "surfaces/settings-section/demo/basic" title: "Immediate preference without save chrome" description: "Toggle an immediately applied preference. No save action means no footer or divider." }}
{{ src: "surfaces/settings-section/demo/actions" title: "Independent integration settings transactions" description: "Explicitly ordered Reset, Test, Save and Review actions; form validation, failure and independent settings transactions." }}
{{ src: "surfaces/settings-section/demo/private" title: "Semantic settings contribution" description: "Shows that a semantic SettingsSection always exposes its standard contribution topology." }}
{{ src: "surfaces/settings-section/demo/narrow" title: "Settings actions in a narrow plugin region" description: "Switch between 300px and 520px local previews to see ordered custom/reset/save actions wrap without changing DOM order." }}

### Scoped styling and constraints

The footer inherits Card's surface tokens but owns its action gap through
`--pm-settings-section-footer-gap` (default `var(--pm-space-2)`). Set the alias
on an ancestor to change one settings region without changing every consumer of
`--pm-space-2`. Long footer action names may wrap inside the available width,
while normal buttons remain single-line. The component uses border-box sizing
for constrained plugin regions. `title={0}` is a valid heading; content presence
uses the same renderable-node semantics as Card.

### Accessibility

- Keep each independently saved section clearly named and preserve the surrounding form's field labels and validation relationships.
- An immediate toggle without a save footer should still expose local state in readable text. Save/reset pending and failure state must remain perceivable; do not rely on disabled styling alone.
- Native Enter submission should follow the same save path so keyboard and pointer users execute one transaction model.

### API reference

<!-- AUTO_PROPS -->
