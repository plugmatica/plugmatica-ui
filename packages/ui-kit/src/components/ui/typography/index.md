---
title: Typography
category: Foundations
description: Semantic text elements with token-governed size, weight, colour and overflow.
sidebar_position: 1
---

Use `Typography.Text` to keep typography consistent with Plugmatica's theme and type scale while choosing the correct **native HTML element** for its meaning.

### When to use

- Headings, body text and metadata in shell chrome, cards, forms and plugins.
- Semantic colours for status or supporting copy; pair colour with descriptive text, not colour alone.
- Long identifiers that may need one-line ellipsis, without removing their full accessible text.

### Examples

{{ src: "ui/typography/demo/basic" title: "Typography in a workspace" description: "Compose an accessible heading, explanatory paragraph and status text using semantic elements and text tokens." }}
{{ src: "ui/typography/demo/scale" title: "Editable type scale" description: "Type a realistic label and compare all six supported size tokens with natural wrapping." }}
{{ src: "ui/typography/demo/semantics" title: "Semantic colour and truncation" description: "Compare status colours and toggle truncation of a long plugin name while preserving its full text." }}

### API reference

<!-- AUTO_PROPS -->

### Usage notes

- `Typography.Text` renders a `span` by default. Use `as="h1"` through `as="h6"` for actual headings and `as="p"` for paragraphs; `size` changes appearance, **not** semantic heading rank.
- `as="label"` supports `htmlFor` when labelling a native form control. Avoid using colour/weight alone in place of an associated label.
- `size`: `xs`, `sm`, `md` (default), `lg`, `xl`, `2xl`. `weight`: `regular` (default), `medium`, `semibold`, `bold`. `leading`: `none`, `tight`, `base` (default), `relaxed`.
- `color`: `default`, `muted`, `subtle`, `primary`, `success`, `warning`, `danger`, `inherit`. `subtle` uses the muted foreground at a configurable alpha; check contrast for small or critical text on your actual surface.
- Ordinary text wraps long, unbroken identifiers when needed to fit its container, without a `break-all` class. `nowrap` prevents wrapping but **does not add an ellipsis**. `truncate` adds block display, hidden overflow and ellipsis, so place it inside a width-constrained parent. Keep the full value available through surrounding context, `title`, or another accessible pattern.
- Set component typography through `--pm-text-*`, `--pm-leading-*`, `--pm-font-weight-*` and the component-owned `--pm-typography-subtle-alpha` override; avoid introducing fixed font values in consumers. Both published CSS entrypoints use these tokens. Defaults are identical in light and dark.

### Accessibility

`Typography.Text` is presentational unless the selected native element carries semantics. Headings follow document order, real links/buttons handle interactions, and semantic colours complement meaningful status text. Use `truncate` thoughtfully: visual ellipsis does not shorten the accessible name, but users who cannot hover may still need a way to see the full string.

For text formatting, use `italic` and `underline` booleans. `align` accepts `start`, `center`, `end`, `left` or `right`; logical start/end follow the writing direction. Omitted props retain the prior appearance, and the chosen `as` element continues to supply semantic meaning.
