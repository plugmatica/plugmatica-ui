---
title: Slider
category: Data Input
description: An input component for selecting a single numeric value from a defined range.
sidebar_position: 1
---

The `Slider` component allows users to make a quick selection from a range of values by sliding a thumb along a track. It provides an intuitive interface for tasks that don't require high precision.

### When to use

- To adjust settings like volume, brightness, or opacity.
- To filter data within a numeric range (e.g., price range).
- When the relative position within the range is more informative than the exact number.

### API Highlights

- **Range**: Define the boundaries using `min` and `max` props (defaults to 0-100).
- **Step**: Control increments with `step` and, for multi-thumb ranges, constrain overlap with `minStepsBetweenThumbs`.
- **Controlled / uncontrolled**: `value` + `onValueChange` mirrors changes; `defaultValue` leaves the thumb positions managed by Radix. `onValueCommit` fires at the end of a drag/keyboard interaction for deferred actions.
- **Vertical Orientation**: Supports vertical orientation via the `orientation` prop.
- **Disabled State**: Can be fully disabled, graying out the track and preventing interaction.

### Examples

{{ src: "ui/slider/demo/basic" title: "Controlled value and price range" description: "Live numeric output from a single thumb and a separately labelled, bounded two-thumb range." }}
{{ src: "ui/slider/demo/orientation" title: "Vertical and inverted" description: "Compare real value changes in vertical, inverted and vertically ranged sliders." }}
{{ src: "ui/slider/demo/states" title: "Step, commit and disabled" description: "Keyboard/drag increments, a separate committed value, a working reset and a read-only example." }}

### Usage details

For a controlled slider, keep a numeric **array** in state (`[50]` or `[min, max]`) and pass both `value` and `onValueChange`. In uncontrolled use, supply `defaultValue`. Every thumb must have a meaningful accessible name: use `aria-label` or `aria-labelledby` for a single thumb and `thumbAriaLabels={["Minimum price", "Maximum price"]}` for a two-thumb range. These labels must be supplied by the caller in its locale.

`onValueChange` is suitable for live previews; `onValueCommit` is for work that should happen after interaction completes. The demonstration's committed value updates **local state**, not a server. Avoid implying a disabled slider saves anything. The range's thumb count is derived from the length of `value` or `defaultValue`, and the existing thumb, track, disabled, focus and orientation appearance comes from `--pm-slider-*` tokens; their defaults are unchanged. The thumb size token describes the full border box, including its border, whether or not Tailwind preflight is loaded. No extra size variants are introduced.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Full keyboard support: Use `Left/Right` or `Up/Down` arrow keys to change values.
- Supports `Home` and `End` keys to jump to the range boundaries.
- Screen readers announce the current, minimum, and maximum values.
- Give a single-value slider a meaningful name with `aria-label` or `aria-labelledby`.
- For range sliders, provide `thumbAriaLabels` so each thumb communicates its purpose independently (for example, minimum and maximum price).
- Adheres to the WAI-ARIA Slider design pattern.
