---
title: Toast
category: Feedback
description: Transient semantic notification messages at the edge of the screen.
sidebar_position: 1
---

Use `Toast` for **non-critical feedback**. Toasts are not a substitute for persistent error messages, required confirmations or validation next to an input. Radix Toast supplies the accessible viewport, dismissal and timing semantics.

### When to use

Show brief, non-critical feedback after an action, such as a local save confirmation or a retryable notification. Place persistent errors and required decisions in the main interface instead.

### Choosing an API

- **High-level:** Wrap the client application once in `AppToastProvider`; call `useToast().toast({ title, description, variant, size, duration, actions, icon, closeButton })` from a child. `toast()` returns the id; `dismiss(id)` closes one notification and `dismiss()` closes all. The hook throws if called outside the provider.
- **Low-level:** Compose `ToastProvider`, `Toast`, and `ToastViewport` directly to control `open`/`onOpenChange` yourself. Use the prop-based `Toast` for title, description, custom icon and actions.
- `duration: 0` means persistent until dismissed. The default is 5000 ms. **Only one `AppToastProvider` is normally needed at app root**; each embedded demo uses its own for isolation.
- The demonstrations below simulate local actions only. No network request, persistence or real upload occurs.

### Examples

{{ src: "overlay/toast/demo/basic" title: "Basic notification and recovery" description: "Show a confirmation, then trigger an error toast with a working local Retry action." }}
{{ src: "overlay/toast/demo/variants" title: "Semantic variants" description: "Compare success, warning, info and destructive accents and see the current selection." }}
{{ src: "overlay/toast/demo/sizes" title: "Small, medium, large" description: "Keep size variants open simultaneously to compare typography and padding." }}
{{ src: "overlay/toast/demo/lifecycle" title: "Persistent notifications and dismissal" description: "Add persistent toasts and dismiss the latest or all with a live count." }}

### Foundation and responsive tokens

`--pm-toast-bg`, `--pm-toast-fg`, `--pm-toast-border`, `--pm-toast-shadow`, `--pm-toast-radius`, size-specific padding and typography tokens, `--pm-toast-viewport-*`, `--pm-toast-z`, `--pm-toast-description-fg`, `--pm-toast-description-line-height`, `--pm-toast-title-weight`, `--pm-toast-column-gap`, `--pm-toast-row-gap`, `--pm-toast-content-gap`, `--pm-toast-close-inset`, `--pm-toast-close-reserve`, `--pm-toast-actions-block-gap` and `--pm-toast-accent-{success,warning,destructive,info}` control the component. The viewport uses logical inline-end positioning and clamps to the window. Persistent queues scroll vertically when their combined height exceeds the available viewport, keeping all dismiss controls reachable; the start-edge semantic accent and close control mirror for RTL. A scoped override must reach the portalled viewport/toast, not only the button that fired `toast()`. Long action labels in direct Buttons or a public Stack wrap within the notification.

### Layout and direction

Single-message notifications center the icon, message and close control on a shared row. Title-plus-description notifications align the icon and dismissal with the title; longer content wraps beneath it. A close button remains near the top of long content rather than overlaying it. `--pm-toast-icon-block-offset` and `--pm-toast-close-inset` default to zero; the latter now offsets the in-flow close control rather than an absolutely positioned button. `--pm-toast-close-reserve` sets the minimum height of the primary row when dismissal is present.

### Accessibility

Radix exposes the toast announcement machinery. Use short, human-readable labels and accessible, working actions. Only show non-critical information that users can still obtain elsewhere. Dismiss controls have a localized accessible name; if using `closeButton={false}`, supply another accessible way to dismiss persistent toasts. Test keyboard dismissal, screen reader announcements, focus behavior, timeouts, swipe dismissal, 200% zoom, light/dark and RTL in an installed app. Animations are disabled under `prefers-reduced-motion`.

### API reference

<!-- AUTO_PROPS -->
