---
title: Banner
category: Feedback
description: Prominent messages at the top of a surface.
sidebar_position: 1
---

Use `Banner` for a contextual message with an optional icon, title, description, action and close control. A persistent notice is not automatically a live region: choose announcement semantics based on the message's urgency and when it appears.

### When to use

- General notices and maintenance messages in a page or section.
- Recoverable errors with a working user action or a path to further details.
- Success feedback **after** a meaningful state transition.
- Contextual notices that must adapt inside a narrow panel or embedded region.

The `variant` options are `neutral` (default), `info`, `success`, `warning` and `danger`. Intent controls appearance, not whether a message is announced to assistive technology.

### Examples

{{ src: "feedback/banner/demo/neutral" title: "Neutral notice" description: "Minimal persistent information, with no live announcement or dismiss action." }}
{{ src: "feedback/banner/demo/with-action" title: "Banner with an action" description: "An in-banner button changes local version state; applying the sample update does not restart an app." }}
{{ src: "feedback/banner/demo/alignment" title: "Message and icon alignment" description: "Compare a description-only banner with an action, a title and description with a dismiss control, and an icon-free message." }}
{{ src: "feedback/banner/demo/success" title: "Success after an action" description: "Local draft saving reveals a success banner; role=status is used only for this dynamic confirmation." }}
{{ src: "feedback/banner/demo/dismissible" title: "Dismiss and restore" description: "Caller-owned visibility is updated by onClose and can be restored." }}
{{ src: "feedback/banner/demo/danger" title: "Error and retry" description: "Simulated retry and expandable diagnostics demonstrate meaningful error recovery without network access." }}
{{ src: "feedback/banner/demo/responsive" title: "Adjustable container width" description: "Resize the banner's own container, review an example endpoint and dismiss the notice to verify container-query wrapping." }}

### API reference

<!-- AUTO_PROPS -->

### Component behaviour

- **Icon:** A non-neutral variant uses its intent icon when `icon` is omitted. Pass a custom React node to replace it, or `icon={null}` to deliberately suppress it. Icons are decorative (`aria-hidden`).
- **Content:** `title`, `description` and `children` accept React nodes. A numeric `0` is valid content. `children` can add advanced content below the description.
- **Actions:** Supply an interactive `action` node (usually a Button with a real handler). `onClose` **does not hide** the Banner; it renders an accessible dismiss button and calls your callback so your state can remove it.
- **Layout:** The leading icon, message group and actions are vertically centered within their row. The icon and message stay together when actions wrap according to the banner's **own container width**, not the browser viewport. In the component-only CSS export, layout utilities like `flex` or width classes require the host's utility CSS; Banner's own `.pm-banner` styling is included.
- **Styling:** Existing `--pm-banner-*` tokens control the layout and intent appearance. `className`, `style`, `data-*` and native ARIA attributes remain forwarded to the root.

### Accessibility

- `Banner` does not force `role="alert"` or `role="status"`. Persistent page notices should not interrupt screen-reader users; dynamically inserted non-urgent results can use `role="status"`, and urgent failures that require immediate attention can use `role="alert"`.
- Default and custom icons are decorative. Make title and description meaningful without relying on their appearance.
- The close button has a translated accessible name. Keyboard users can activate it with Enter or Space; the consumer controls dismissal and focus restoration if the surrounding workflow requires it.
- If actions expand an associated details region, connect the trigger with `aria-controls` and keep `aria-expanded` synchronized with local state.
- Test long content, localized text and both full and components-only CSS entrypoints inside real host layouts.

Long action labels in direct Buttons or a public Stack wrap within the available notice width while retaining their Button size and density.
