---
title: Stepper
category: Navigation
description: An accessible ordered sequence of steps for workflows, navigation and progress.
sidebar_position: 1
---

`Stepper` represents the stages of a workflow. Its `value` and `defaultValue` are **zero-based item indexes**, not step keys. Give steps stable `key` values when their order may change. `onValueChange` makes each enabled step a native button; omit it for a read-only progress indicator.

### When to use

- Show where someone is in a multi-stage checkout, onboarding or approval process.
- Let someone revisit completed steps or choose another permitted step in a non-linear workflow.
- Explain the difference between active, completed, pending and error states without relying on colour alone.
- For an actual form wizard, pair `Stepper` with separately managed content, validation and persistence; it is **not** a form engine.

### Examples

{{ src: "navigation/stepper/demo/basic" title: "Sequential checkout steps" description: "Move backward and forward through a local three-stage checkout; the active content changes visibly, while inaccessible future stages remain disabled." }}
{{ src: "navigation/stepper/demo/interactive" title: "Non-linear selection and a gated step" description: "Select any enabled step with pointer or keyboard, approve a prerequisite locally, and observe the disabled publish step becoming selectable." }}
{{ src: "navigation/stepper/demo/orientation" title: "Orientation and indicator size" description: "Compare non-interactive horizontal/small and vertical/large progress indicators without duplicating the controlled navigation workflow." }}
{{ src: "navigation/stepper/demo/responsive" title: "Container-responsive long labels" description: "Toggle between narrow and available-width hosts to see long labels reflow; Stepper follows its own container rather than a viewport breakpoint." }}
{{ src: "navigation/stepper/demo/status" title: "Explicit statuses and custom glyphs" description: "Compare completed, active, pending, error and custom icon precedence; toggle numbered indicators without changing the stored step statuses." }}

### API and state behavior

- `items` contains `title`, optional `description`, stable `key`, `status`, `icon` and per-item `disabled`.
- `value` is controlled; `defaultValue` initializes uncontrolled state. `onValueChange(index)` is the opt-in interactive contract. The current index must be a valid integer (for non-empty items) or the component throws `RangeError`.
- Without an explicit `status`, earlier steps are completed, the current step is active, and later steps are pending. An explicit `status` replaces that derived state, including its active semantics; use an explicit `active` status for whichever step should announce `aria-current="step"`.
- `direction="horizontal"` or `"vertical"`, `size="sm" | "md" | "lg"`, `showStepNumbers`, `disabled`, standard `className`, `style`, and ordered-list attributes are supported.
- In a horizontal Stepper, the **40rem container query** stacks the items when Stepper's own inline size is constrained; it does not use the browser viewport as the only input. RTL connector geometry follows the logical next item.
- Disabled steps cannot be activated through a native button. This component does not enforce linear navigation automatically: set `items[index].disabled` based on your workflow rules as shown in the first two demos.

### Component tokens and integration

The canonical foundation chain remains `tokens.css` → `component-tokens.css` → `Stepper.css`. Both `@plugmatica/ui-kit/styles.css` and `@plugmatica/ui-kit/components.css` support these component tokens without changing shared primitive defaults.

```css
/* Independently control step-to-step and control-content spacing. */
.checkout-progress {
  --pm-stepper-root-gap: var(--pm-space-4);
  --pm-stepper-control-gap: var(--pm-space-4);
}

/* Adjust label size/colour without changing global typography. */
.review-progress {
  --pm-stepper-title-size: var(--pm-text-md);
  --pm-stepper-title-fg: hsl(var(--pm-primary));
}

/* Changing the indicator circle size also requires its connector alignment
   offset to be changed in the same scope. Inherited calculated CSS custom
   properties are resolved on the defining ancestor, not recalculated below. */
.large-indicator-progress {
  --pm-stepper-icon-size-md: var(--pm-space-10);
  --pm-stepper-conn-left-vertical: calc(
    (var(--pm-space-10) - var(--pm-stepper-connector-width)) / 2
  );
}
```

The indicator number font sizes, glyph size, title/description typography and colours, border width, focus ring, connector thickness and disabled opacity are centrally governed. A component `style` prop can also override tokens on the Stepper element. The default standard density and all existing public props are unchanged.

### Accessibility

- Native `<ol>` and `<li>` retain reading order and progression. Give the list a contextual `aria-label` if multiple steppers appear on one page.
- With `onValueChange`, enabled steps are native buttons (Tab, Enter and Space). Stepper intentionally **does not** implement arrow-key roving navigation: it is an ordered list of buttons, not a tablist.
- The active step reports `aria-current="step"`; localized screen-reader-only text names each status. An explicit error state is announced in addition to its glyph and colour.
- Disabled steps and the entire `disabled` mode use native disabled buttons. Focus remains visible on the indicator for keyboard navigation. Custom icons are decorative within the hidden indicator header; the step title and status remain spoken.
- The responsive layout supports long descriptions and narrow containers. Validate your host at 200% zoom and in right-to-left locales before release; source-only CSS probes do not substitute for mounted application testing.

### API reference

<!-- AUTO_PROPS -->
