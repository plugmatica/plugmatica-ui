---
title: Spinner
category: Feedback
description: Loading indicator.
sidebar_position: 1
---

Spinner is a noninteractive, token-sized progress indicator. The ring is decorative unless given an accessible name. A spinner does not start, monitor or finish an operation; the owner controls when it appears.

### When to use

- While waiting for a real operation to finish, pair a decorative Spinner with visible loading text and set `aria-busy` on the affected region. Clear `aria-busy` when content is ready.
- In button loading states, prefer the Button component's `loading` prop to manage the icon replacement and disabled state.
- Use a named Spinner only when its own status role is necessary; `aria-label` or `aria-labelledby` opts it into the accessibility tree. Do not add an extra live status announcement for the same loading operation.
- Size values `sm`, `md` and `lg` map to `--pm-spinner-size-*`; border thickness, radius and animation duration remain token-driven. Consumers can override these tokens in a scoped container without changing density defaults.

Import `Spinner` from `@plugmatica/ui-kit` and load either the full `styles.css` or component-only `components.css` entrypoint. The latter does not supply your host's arbitrary Tailwind utilities.

### Examples

{{ src: "ui/spinner/demo/basic" title: "Minimal loading indicator" description: "Pair a decorative Spinner with a visible loading message in a busy region." }}
{{ src: "ui/spinner/demo/sizes" title: "Select a spinner size" description: "Switch between sm, md and lg to see the ring geometry change without changing its semantics." }}
{{ src: "ui/spinner/demo/accessibility" title: "Accessible status and busy region" description: "Use aria-labelledby for a named status and finish a locally simulated synchronisation." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- A decorative spinner is hidden from assistive technology by default. Mark the surrounding region with `aria-busy="true"` when that region is loading.
- When the spinner itself needs an accessible name, provide `aria-label` or `aria-labelledby`; Spinner then exposes `role="status"` automatically, unless you supply another role. An `aria-labelledby` ID must refer to real, descriptive visible text.
- Avoid announcing both a labelled Spinner and a separate live-region loading message for the same operation. A static spinner does not automatically announce progress changes.
- `prefers-reduced-motion: reduce` stops rotation and keeps the ring visible. This is not a replacement for the actual completion message.

The ring diameter includes its border and does not shrink beside a longer status label. No browser reset is required.
