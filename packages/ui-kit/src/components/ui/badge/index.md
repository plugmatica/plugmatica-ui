---
title: Badge
category: Data Display
description: Badges are compact rounded labels used for statuses, counts, or metadata.
sidebar_position: 1
---

Badges are compact rounded labels used for statuses, counts, or metadata.

### When to use

- To indicate status (New, Beta, Error, Success, Warning)
- To show small counts (notifications, issues)
- To surface short metadata inline with text

### Examples

{{ src: "ui/badge/demo/basic" title: "Basic variants" description: "Compare every semantic variant, all three sizes and one-digit versus multi-digit counter geometry. This is the static reference for visual choices and numeric badges." }}
{{ src: "ui/badge/demo/status-indicators" title: "Status indicators" description: "Compare persisted dot and icon statuses with a locally simulated stream that can be started or stopped. The pulse only appears while the simulated stream is active; the label and live feedback explain the state without relying on colour or motion." }}
{{ src: "ui/badge/demo/with-button" title: "With buttons" description: "Mark local notifications as read, resolve individual issues and reset the counters. The trailing Badge demonstrates one-digit circles, multi-digit labels, disabled actions and visible, announced feedback; no backend data is changed." }}
{{ src: "ui/badge/demo/scoped-indicators" title: "Indicator size presets" description: "Compare the built-in small, medium and large status indicators without styling overrides." }}
{{ src: "ui/badge/demo/in-text" title: "Inline in text" description: "Compose badges directly inside Typography.Text to surface key metadata. Inline badges work well for plans, environments, billing cycles, or other short pieces of metadata that need subtle emphasis inside body copy." }}

### Variants

Use semantic variants when the badge communicates platform state: `success`, `warning`, `info`, or `destructive`. Use `default`, `secondary`, and `outline` for neutral metadata. All variants resolve through Plugmatica badge tokens so themes can change their appearance without changing plugin code.

Badge geometry is consistent across variants and indicators: ordinary labels use the same compact rounded rectangle whether or not an indicator is present. Indicators change the contents and semantic emphasis of the badge, not its silhouette. Single-character primitive counters are the deliberate exception and remain circular.

For compact persisted status badges, add `indicator="dot"`. The dot inherits the badge foreground colour, so `variant="success" indicator="dot"` creates a consistent semantic status marker without plugin-owned CSS. Use `indicator="pulse"` only when the state is genuinely live or ongoing (for example connected, streaming, or processing); do not use motion simply to make a normal stored status more prominent. You can also pass a small icon element to `indicator` when the icon itself materially improves recognition. Indicators are decorative because the badge label carries the accessible state text. Pulse animation is disabled when the user prefers reduced motion.

When composing a badge inside a compact control, choose the compact badge size explicitly. For example, pair `Button size="sm"` with `Badge size="sm"`. Badge sizing is independent of its parent so an explicitly selected badge size is never silently overridden by composition CSS.

Single-character primitive content (for example the count `3`) is rendered as a circle automatically. Longer counts and labels such as `12`, `Beta`, or `New` remain compact rounded rectangles. Numeric badges use tabular numerals for stable count widths. Keep long labels short in real applications: badges deliberately do not wrap. If a label is unexpectedly long, constrain or scroll its parent rather than assuming the badge truncates text automatically.

#### Styling and customization

`Badge` uses component tokens for size, typography, variants and indicators. In addition to the established `--pm-badge-*` colour/size variables, the indicator tokens `--pm-badge-indicator-dot-size-{sm,md,lg}`, `--pm-badge-indicator-icon-size-{sm,md,lg}`, `--pm-badge-indicator-dot-ring-shadow`, and `--pm-badge-indicator-pulse-*` control dot sizes, icons, the status halo and motion. For example, scope `--pm-badge-indicator-dot-size-md: var(--pm-space-2)` on a containing region to make only medium status dots 8px in that region. For advanced theming (not required for the demos), a consumer may apply a scoped stylesheet rule:

```css
.connection-summary {
  --pm-badge-indicator-dot-size-md: var(--pm-space-2);
  --pm-badge-indicator-gap: var(--pm-space-2);
}
```

This is an opt-in consumer override, not a global compact-density mode. Motion still respects `prefers-reduced-motion`.

When a badge is part of a `Button`, pass it through the button's `trailing` slot instead of nesting it directly in the label. The button then owns the spacing and alignment between its label and trailing content. `Badge` deliberately does not add contextual margins because the same component is also used in text, tables, cards, and other layouts.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

Badges are passive metadata/status and are rendered as a `span`; they are not interactive controls. The interactive examples place actions on real `Button` elements and report changes in a `role="status"` region. They will be announced by screen readers as normal text.

- If a badge conveys important state (e.g. “Error”, “Beta”), ensure the meaning is also expressed in nearby text or context.
- If a badge is used as the only indicator of status, consider adding an accessible label on the surrounding UI (or provide additional text) so meaning isn’t conveyed by color alone.
- For interactive behavior, use a proper interactive component (for example `Button`) instead of attaching click/keyboard behavior to a badge.
