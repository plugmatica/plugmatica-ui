---
title: Error State
category: Feedback
description: Shown when a major error occurs, with an explicitly ordered set of recovery actions.
sidebar_position: 1
---

Error States provide a clear message and potential resolution when things go wrong.

### When to use

- When a component or page fails to fetch data.
- After a network timeout.
- When an unexpected runtime error is caught.

### Ordered recovery actions

`ErrorState` uses the same ordered structured-action API as `EmptyState`. To
request a standard Retry action, include `{ key: "retry" }` **at the position
you want**. Only that key receives the UI-kit-owned translated Retry label; all
other keys require a label. No Retry button is added implicitly.

```tsx
<ErrorState
  title="Could not load records"
  actions={[
    { key: "diagnostics", label: "Diagnostics", variant: "text" },
    { key: "retry" },
    { key: "support", label: "Recovery help", variant: "outlined" },
  ]}
  onAction={(action) => {
    if (action.key === "retry") return reload();
    if (action.key === "diagnostics") return showDiagnostics();
    if (action.key === "support") return showRecoveryHelp();
  }}
/>
```

`retry` remains a normal extension-aware Plugmatica Button action with its
stable key. `disabled`, `loading`, `hidden`, `extension` overrides and normal
`onAction` dispatch work just as for other `ActionDefinition` entries. The
explicit array determines DOM and focus order; moving Retry does not rename it.

**Compatibility:** `retryAction`, `primaryAction` and `secondaryAction` are still
accepted for existing consumers. The old primary-over-retry precedence and
outlined secondary appearance are preserved via the canonical ordered renderer.
Do not combine them with `actions`; new integrations should use `actions`.

### Examples

{{ src: "feedback/error-state/demo/basic" title: "Basic Error State" description: "A translated Retry action that recovers a failed preview." }}
{{ src: "feedback/error-state/demo/custom-icon" title: "Custom Icon Error State" description: "Configuration guidance with an owner-defined action." }}
{{ src: "feedback/error-state/demo/recovery" title: "Mixed recovery actions" description: "Diagnostics, translated Retry, and recovery help in deliberately mixed order." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Communicate the error clearly without jargon; the default warning icon is decorative because the title and description carry the error meaning.
- Provide an obvious recovery action when recovery is possible, and place it in a logical keyboard order.
- Add `role="alert"` only when an error appears dynamically and requires immediate announcement.
