---
title: Panel
category: Surfaces
description: A semantic open/close container for secondary or contextual content.
sidebar_position: 1
---

Panel is the Plugmatica semantic container for secondary or contextual content and is extensible by construction. Use a stable `extension` only when the compiler cannot derive the intended identity. Plugin authors do not choose a separate primitive or semantic variant.

### When to use

- For contextual or secondary content with a meaningful open/close lifecycle.
- When the platform should be able to observe or intercept that visibility transition.
- Use `Card` for always-visible content and `Sheet`/`Dialog` for overlay interactions.

### Extensibility

`Panel` is the standard `panel` surface. Its spatial contribution regions remain stable whether owner content is present or not, while open and close run through `panel.open` and `panel.close`. The internal toggle is implementation chrome and does not create a second semantic Button action.

A controlled Panel retains its heading when closed and exposes a built-in Open action. Both Open and Close pass through cancellable extension operations. While an operation is pending, the toggle is disabled; failures appear in the panel. A closed Panel without `onOpenChange` renders nothing because it has no reopening control.

Use Card for a static surface and SettingsSection for independently saved preferences. Panel is not a form or a replacement for either.

## Examples

{{ src: "surfaces/panel/demo/basic" title: "Static contextual panel" description: "Always-visible secondary content and a long identifier that can wrap at narrow widths." }}
{{ src: "surfaces/panel/demo/actions" title: "Refresh recent activity and inspect history" description: "Refresh appends an activity entry; Open history changes the displayed subset." }}
{{ src: "surfaces/panel/demo/controlled-open" title: "Open, close and extension cancellation" description: "Both built-in open and close controls enter the semantic lifecycle. A preview hook can prevent close." }}

### Token and responsive contract

Panel consumes `--pm-panel-padding`, `--pm-panel-border-width`, `--pm-panel-radius`, and semantic surface/border colours from the central component foundation. The root uses border-box sizing so `width: 100%` stays within padded or bordered narrow containers even with the component-only stylesheet. `--pm-panel-error-font-size` controls lifecycle error text without adding another typography scale. Its 36rem container-query layout threshold is a technical responsive exception; the standard density is unchanged.

### Accessibility

- The controlled heading/toggle remains keyboard reachable when a closed Panel can be reopened.
- Open/close state is communicated through the trigger semantics rather than visual treatment alone.
- Do not place a closed, non-reopenable Panel in the accessibility tree; the component renders nothing in that state.

### API reference

<!-- AUTO_PROPS -->

`Panel` and `Card` share a private nine-zone resolution/row renderer; Panel-specific open/close operations, error state and persistent grid shell stay local.

The action and footer zones constrain long direct Button labels and Buttons inside a public Stack. They preserve size/density minimums while permitting text wrapping. Extension regions still render in their existing semantic order.
