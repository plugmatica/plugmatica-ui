---
title: Collapsible
category: Surfaces
description: An interactive component which expands/collapses a panel.
sidebar_position: 1
---

Collapsible is a Radix-backed disclosure for toggling one content section. The `trigger` must be a **single focusable element** (normally a public `Button`), because Radix passes trigger and accessibility attributes to that element using `asChild`. Avoid wrapping a button in a non-interactive `div` as the `trigger`.

### When to use

- To hide content that is not immediately relevant to the user.
- To create custom disclosure patterns.
- When you need a simple show/hide toggle for a specific section of the UI.

### Examples

{{ src: "surfaces/collapsible/demo/basic" title: "Controlled disclosure" description: "A real button toggles a controlled list; visible status confirms the change." }}
{{ src: "surfaces/collapsible/demo/default-open" title: "Uncontrolled default-open" description: "Radix owns the initial expanded state, including long wrapped content." }}
{{ src: "surfaces/collapsible/demo/disabled" title: "Disabled to enabled" description: "Toggle eligibility and inspect disabled trigger behavior before expanding." }}

### Token and motion contract

`--pm-collapsible-motion-duration` and `--pm-collapsible-motion-easing` map to shared motion primitives without changing default timing. When reduced motion is requested, CSS expansion animations are removed; Radix still manages the disclosure state. Keep the trigger keyboard-focusable and check `aria-expanded` as it changes.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Follows the [WAI-ARIA Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/).
- The trigger button has `aria-expanded` and `aria-controls` attributes managed by Radix UI.

Compose content with Stack, List or Card. Long Button trigger labels wrap within the disclosure width; size and density presets still determine the minimum trigger height.
