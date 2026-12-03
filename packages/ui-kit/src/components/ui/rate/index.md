---
title: Rate
category: Data Input
description: Accessible star-rating input using radio-group semantics.
sidebar_position: 1
---

Rate allows users to provide feedback or choose a value from a small star-based scale. It follows Plugmatica's standard controlled/uncontrolled contract through `value`, `defaultValue`, and `onValueChange`.

### When to use

- To collect a rating where a small discrete scale is meaningful.
- To show an editable evaluation score.
- Prefer a numeric input or slider when the scale is large or precision matters.

### Examples

{{ src: "ui/rate/demo/basic" title: "Controlled and disabled ratings" description: "Edit a five-star rating, compare a disabled previous score, and read local feedback." }}
{{ src: "ui/rate/demo/count" title: "Custom scale lengths" description: "Control independent three- and ten-point ratings and observe both outputs; long scales wrap on narrow hosts." }}
{{ src: "ui/rate/demo/clear" title: "Clear an existing rating" description: "Choose the active star again or use an explicit clear action, and inspect the zero-value state." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- `count` must be a positive integer and invalid configuration fails deterministically.
- `allowClear` allows pointer activation of the currently selected rating to clear the value back to zero.
- `disabled` makes every rating option non-interactive.
- Use `aria-label` or `aria-labelledby` to replace the built-in localized group label when the surrounding form provides a more specific name.

### Accessibility

- The component follows the WAI-ARIA radio-group interaction model using `radiogroup` and `radio` semantics.
- Only one rating option participates in the tab sequence at a time. If `count` decreases, the focusable option is clamped to a valid star.
- In LTR, `Right`/`Up` increases and `Left`/`Down` decreases the rating. In RTL, horizontal arrows reverse to follow the visual direction; `Up`/`Down` remain numeric.
- `Home` and `End` move directly to the first and last values.
- Each value receives a localized accessible name such as `4 of 5 stars`.

Unselected stars use the theme’s muted foreground colour for a clearly visible outline; selected stars retain their filled warning colour. Both are component tokens, not demo styles.
