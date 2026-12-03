---
title: Progress
category: Feedback
description: Determinate and indeterminate progress for local or asynchronous work.
sidebar_position: 1
---

`Progress` displays an operation's completion state; it **does not start, poll or advance work itself**. Keep the value in the consuming component and update it from your own operation. The examples below use deterministic in-memory state, not uploads or requests.

### When to use

- Use **determinate** progress when you can report `value` out of `max` (for instance, imported records or processed batches).
- Omit `value` for **indeterminate** progress while you have no meaningful estimate. Once known, supply a number; `aria-valuenow` will then be present.
- Prefer the default linear style for a process with a useful textual explanation. Use `type="circular"` for a compact contextual indicator.
- Always provide an accessible name: a meaningful visible `label`, `aria-label`, or `aria-labelledby`. A number or percentage by itself is not an operation name.

### API highlights

- **Single public component:** `Progress` supports `type="linear"` (default) and `type="circular"`; `LinearProgress`/`CircularProgress` are internal implementations, not public exports.
- **Value:** The default `max` is `100`. Numeric values are clamped into `[0, max]`; invalid or nonpositive `max` values fall back to `100`. Omission of `value` activates the indeterminate visual state; `value={0}` is determinate (not loading).
- **Semantic intent:** `color="primary" | "success" | "warning" | "destructive"` controls the indicator colour, not the reported numeric progress.
- **Geometry:** `thickness` sets the linear track height or circular SVG stroke; `size` is the circular diameter. Numbers are in CSS pixels, strings accept CSS lengths. The existing defaults are unchanged.
- **Text:** `label` provides the visible text and the accessible name unless a caller supplies one. `showValue` displays a rounded percentage only when a numeric `value` is present; on a circular indicator a custom `label` occupies the centre instead of `showValue`. A numeric `label={0}` is valid. For linear progress, `valuePosition="end"` aligns the percentage beside the track (useful in table cells); `above` remains the default. A visible operation label still sits above the track, and circular/indeterminate rendering is unchanged.
- **Accessibility:** Both styles use `role="progressbar"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow` for determinate values. Indeterminate progress omits `aria-valuenow`; reduced-motion preferences stop looping animations and preserve a visible static segment. Use a separate status message for important phase/completion announcements rather than making every incremental percentage an aggressive live region.

### Accessibility

The progress element is a read-only status indicator, not a control. It exposes `role="progressbar"` and its range through ARIA; its descendants are presentational in the accessibility tree. Supply a meaningful operation name via `label`, `aria-label` or `aria-labelledby`. When progress is unknown, omit `value` rather than passing `0`: indeterminate progress omits `aria-valuenow`. Animations and value transitions stop under `prefers-reduced-motion: reduce`, with a static visible indicator for the unknown state. Long, unbroken linear labels wrap within their container. Announce significant state changes in a separate, appropriately polite status message; do not announce every fraction as a live alert.

### Design tokens

The component consumes the existing governed `--pm-progress-*` tokens for track and indicator colours, track height, radius, circular size/stroke, typography, spacing, transition timing and animation duration. Consumers may scope `--pm-progress-height`, `--pm-progress-size`, `--pm-progress-circular-stroke-width` and other documented component variables without changing global defaults. `size` and `thickness` props override their corresponding component-local variables. Fixed SVG path lengths and percent-to-dash calculations are runtime geometry, not density values.

### Examples

{{ src: "feedback/progress/demo/linear" title: "Linear progress with owned state" description: "Advance and reset five local import batches; a controlled value, custom maximum and completion colour respond to real button clicks." }}
{{ src: "feedback/progress/demo/circular" title: "Circular size, stroke and semantic colours" description: "Change diameter and stroke width with the public props, then compare all four semantic ring colours." }}
{{ src: "feedback/progress/demo/indeterminate" title: "Unknown to known progress" description: "Switch a locally simulated operation between indeterminate, halfway and completed states; notice when the numeric value appears." }}
{{ src: "feedback/progress/demo/labels" title: "Accessible names and count-based maxima" description: "Advance a 12-contact sample; compare the visible percentage with a circular count overlay and a separate accessible name." }}

### API reference

<!-- AUTO_PROPS -->

Circular progress retains its requested diameter in a flex row, rather than shrinking into an ellipse. Allow accompanying text to wrap or place the row in a wrapping Stack.
