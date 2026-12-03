---
title: Skeleton
category: Feedback
description: Decorative loading placeholders and composable presets.
sidebar_position: 1
---

Skeletons reserve the shape of content while it is loading. `Skeleton` is a decorative `div`, not a progress bar, and its presets use the same underlying component with token-defined dimensions. Use the same approximate layout as the eventual content to reduce visual shifts.

### When to use

- While a real content region is waiting for a result, and the final layout is reasonably predictable.
- To represent a card, heading, text row, avatar or button until the real content is available.

Avoid using a placeholder as the only accessible loading message: the skeleton elements are hidden from assistive technology by default.

### Examples

{{ src: "ui/skeleton/demo/basic" title: "Adjustable text rows" description: "Use the base Skeleton with varied widths, then add or remove rows to preview a text-loading layout. These controls do not start a network request." }}
{{ src: "ui/skeleton/demo/card" title: "Loading to real content" description: "Compose a profile-card placeholder and explicitly reveal example content; observe aria-busy and live status changes. Loading is simulated locally, not fetched." }}
{{ src: "ui/skeleton/demo/presets" title: "Four preset shapes and overrides" description: "Compare SkeletonAvatar, SkeletonTitle, SkeletonText and SkeletonButton, then toggle the public width and height props." }}

### Sizing and tokens

All presets inherit the base `--pm-skeleton-bg`, `--pm-skeleton-radius`, `--pm-skeleton-shimmer`, `--pm-skeleton-shimmer-width`, `--pm-skeleton-duration` and `--pm-skeleton-ease`. Preset size tokens are `--pm-skeleton-text-height`, `--pm-skeleton-title-width`, `--pm-skeleton-title-height`, `--pm-skeleton-avatar-size`, `--pm-skeleton-button-width` and `--pm-skeleton-button-height`.

The base Skeleton has a visible, full-width text-line default. Set `width` and `height` directly (numbers are CSS pixels; strings accept CSS lengths and percentages). Presets retain their token sizes unless a dimension is supplied. Width is bounded by the available inline space. Use `SkeletonAvatar` for a circular shape. No utility classes or external stylesheet are needed; existing consumer `className` and `style` overrides remain supported.

### Accessibility

- `Skeleton` and its presets default to `aria-hidden="true"`. They are decorative; do not give them an interactive role or a tab stop.
- On a **real pending region**, set `aria-busy="true"` until data is ready, then render the final content and clear busy. Put a short `role="status"` message **outside** that busy region so assistive technology can announce progress. The card example deliberately toggles local state to illustrate this contract.
- CSS respects `prefers-reduced-motion: reduce`: the shimmer disappears but the placeholder remains visible at the same size. Consumers can still customise the standard-motion shimmer duration through its component token.
- Skeletons do not indicate completion percentage. Use an actual progress indicator for measurable progress.

### API reference

<!-- AUTO_PROPS -->
