---
title: Callout
category: Feedback
description: Contextual inline notices for tips, warnings, errors and next steps.
sidebar_position: 1
---

Use `Callout` to explain a condition **near the field, form or section it affects**. Unlike a transient Toast, it remains visible while the surrounding content is relevant. A Banner is better for a broader, page-level notice.

### When to use

- Show guidance, contextual status or a validation explanation that belongs to one section.
- Explain a consequence before someone changes a setting.
- Place an action beside a message when the user can resolve it immediately.
- Keep urgent live announcements deliberate: `Callout` does **not** set `role="alert"` or `role="status"` automatically.

### API and behaviour

- `variant`: `neutral` (default), `info`, `success`, `warning` or `danger`. Visual intent alone does not announce a message.
- `size`: `sm` or `md` (default), choosing governed font size and padding tokens.
- `icon`, `title`, `description`, `children` and `actions`: optional ReactNode content. Icons are decorative; the written message must carry the meaning. Omit `icon` to show no icon; explicitly passing `null` also suppresses it.
- `actions`: accepts ordinary Buttons, links or other consumer-managed controls. Their effects, including dismissal or navigation, belong to the consumer; Callout does not provide an internal action handler.
- For dynamically inserted success/error feedback, apply a suitable `role` or live-region pattern _when_ an announcement is necessary. The static examples intentionally do not announce themselves.

### Examples

{{ src: "feedback/callout/demo/basic" title: "Five semantic intents" description: "Compare neutral, info, success, warning and danger with realistic static messages and decorative icons." }}
{{ src: "feedback/callout/demo/sizes" title: "Compact and standard" description: "Compare the two token-governed size presets using the same type of contextual content." }}
{{ src: "feedback/callout/demo/alignment" title: "Message and icon alignment" description: "Compare a compact single-line message with an action, a larger warning icon and a titled message." }}
{{ src: "feedback/callout/demo/with-action" title: "Actions with visible local outcomes" description: "Apply or reset a sample update and expand local notes. These actions change example state only." }}
{{ src: "feedback/callout/demo/responsive" title: "Adjustable container width" description: "Resize the parent pane to see how actions wrap based on Callout width, then inspect local example details." }}

### API reference

<!-- AUTO_PROPS -->

### Layout and styling

Callout uses semantic background, border, text and icon colours with component tokens such as `--pm-callout-padding-x-md`, `--pm-callout-gap`, and `--pm-callout-body-min-inline-size`. Consumer token overrides can be scoped to a parent without altering the global theme. Avoid replacing them with arbitrary inline pixels.

The icon, message body and actions are vertically centered within each flex row. A multi-line message body is centered as a group; text remains start-aligned. The icon wrapper uses flex alignment, so an inline SVG does not introduce baseline spacing, and the caller controls the icon size.

Callout fills its available inline width, including when composed in a start-aligned Stack. The actions area wraps at Callout's **own inline size**: a relatively narrow Card, Sheet or split pane can trigger its container-query rules even in a wide browser window. The icon and message remain together while actions move to a full row, and very narrow callouts let a direct Button child fill that row. Direct Buttons and Buttons in a public Stack can wrap long labels while retaining their size and density minimums. Other custom wrappers remain consumer-managed. Where using `components.css` alone, host Tailwind utility classes are not provided automatically.

### Accessibility

- Supply a meaningful title and/or description; do not depend on colour or the decorative icon.
- The component forwards native HTML attributes, refs, `className` and inline `style`, including explicit `role`/`aria-live` chosen by the caller.
- Use actual buttons and links in the action slot with visible labels, accessible focus behaviour and observable outcomes.
- Keep dynamically updated status feedback outside a static callout when it makes announcements clearer; an action should not simulate backend persistence without saying so.
