---
title: Empty State
category: Feedback
description: Placeholder shown when a list or view is empty, with explicitly ordered next-step actions.
sidebar_position: 1
---

Empty States explain why a view contains no data and guide the next meaningful step.
They are presentational surfaces: the owning feature controls filters, navigation,
fetching and state changes. `onAction` receives the stable `ActionDefinition.key`;
the component does not clear filters, create records or announce updates itself.

### When to use

- After a search with no results.
- In a new dashboard with no activity yet.
- When a user has deleted all items in a list.

### Ordered actions

Use `actions` for **one collection in exact declared order**. Each item is an
`ActionDefinition` with a stable `key` and a label; `variant`, `color`,
`disabled`, `loading`, `hidden` and explicit `extension` overrides remain
available. The component renders the actions using the standard extension-aware
Button and forwards execution to a single `onAction`. No default action is added.

```tsx
import * as React from "react";
import { EmptyState, Stack, Typography } from "@plugmatica/ui-kit";

export function CustomersEmptyState() {
  const [selection, setSelection] = React.useState("No action selected");
  return (
    <Stack gap="md">
      <EmptyState
        title="No customers"
        actions={[
          { key: "import", label: "Import customers", variant: "outlined" },
          { key: "create", label: "Create customer", color: "primary" },
          { key: "help", label: "Help", variant: "text" },
        ]}
        onAction={(action) =>
          setSelection(`Demo action selected: ${action.key}`)
        }
      />
      <Typography.Text as="p" role="status">{selection}</Typography.Text>
    </Stack>
  );
}
```

Array order controls both visual and keyboard order, including on narrow
screens. Long action labels wrap within the surface without clipping or changing the normal Button size preset. Changing an action's position or label does not change its key.
A hidden action does not render, but its key must still be unique. There is no
`preset`, `primary`, or `additional` ordering category.

**Compatibility:** Existing `primaryAction` and `secondaryAction` props remain
supported for already-published plugins. Their two-slot ordering and secondary
outlined appearance are preserved by an adapter to the same canonical renderer.
Do not combine either legacy prop with `actions`: doing so is an error. New
plugins should use `actions`.

`actionContent` remains an escape hatch for complex, non-ActionDefinition content.
It renders **after** all structured actions, never between two of them; use a
structured action when order, identity and standard button behaviour matter.

### Examples

{{ src: "feedback/empty-state/demo/basic" title: "Recover from a no-results filter" description: "A real archived-only filter produces an empty result; clearing it shows sample items and updates the result count." }}
{{ src: "feedback/empty-state/demo/compact" title: "Compact, actionless placeholder" description: "The sm preset is suitable for a narrow passive section, without decorative icons or unnecessary actions." }}
{{ src: "feedback/empty-state/demo/variants" title: "Intent variants and ordered actions" description: "Compare info/neutral treatments, complete a local sample action, and inspect three independently ordered inbox outcomes." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Use `size="sm"` for small host panes; `md` and `lg` provide more padding. These are spacing presets, not a global compact-density switch.
- `neutral` and `info` change the visual icon treatment. The component does not imply a status/alert role or inject an automatic heading level; if a semantic heading is needed, pass an `h2`/`h3` in `title` appropriate to the surrounding page.
- Provide a clear, descriptive title and action; the decorative icon is hidden from the accessibility tree.
- Keep actionable labels specific to the empty condition rather than using vague labels such as “Continue”.
- When action order changes, ensure the keyboard focus order still follows the intended reading order.
- `EmptyState` does not create a live region. Search-result counts or dynamically changing status should be announced by the owning feature when required.

### Responsive and token behaviour

The surface uses `--pm-empty-state-*` component tokens for background, border,
spacing, icon treatment and body width, backed by the shared light/dark theme.
Long unbroken titles/descriptions wrap inside narrow containers. Consumer
classes/styles can still override the surface; keep native controls in the
owning feature, and do not rely on the full Tailwind reset when importing the
components-only stylesheet.
