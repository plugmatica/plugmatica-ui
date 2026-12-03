---
title: Avatar
category: Data Display
description: Avatars represent a person or entity using an image, initials, or an icon.
sidebar_position: 1
---

Avatars represent a person or entity using an image, initials, or an icon.
They are fully token- and CSS-driven, using `data-size` and `data-shape` attributes
to control sizing and shape consistently across the platform. All size, colour, typography, and radius defaults come from the shared component-token layer.

### When to use

- To represent a user, teammate, or customer
- To indicate ownership or assignment in lists, tables, or cards
- To visually anchor profile menus, comments, or activity feeds

### Examples

{{ src: "ui/avatar/demo/basic" title: "Image, named fallback and decorative avatar" description: "A self-contained image alongside a labelled initials fallback and a decorative icon. No external image host is required." }}
{{ src: "ui/avatar/demo/sizes" title: "Four token-controlled sizes" description: "Compare `sm`, `md`, `lg`, and `xl` with readable labels. Component tokens supply each size and font scale." }}
{{ src: "ui/avatar/demo/shapes" title: "People and team shapes" description: "Circle and square shapes use semantic radius tokens without changing Avatar usage." }}
{{ src: "ui/avatar/demo/initials" title: "Initials fallback" description: "Use initials as a simple, brand-neutral fallback. Initials are a great fallback when you don't have an image (or you don't want to load one)." }}
{{ src: "ui/avatar/demo/in-list" title: "Avatar in a team list" description: "An avatar with a loaded image and one with initials, inside a public List with accessible name and email details." }}
{{ src: "ui/avatar/demo/broken-image" title: "Recover from a failed image" description: "A deterministic invalid image triggers the fallback and `imgProps.onError`; click retry to load a valid replacement and see `onLoad` feedback, then reproduce a fresh invalid source." }}

### Image loading and recovery

`src` and `alt` are independent. When `src` is absent or fails, Avatar shows
`fallback` (or its default user icon); if `alt` is non-empty, that fallback is
exposed as one named image to assistive technology. The component tracks the
failed URL and will render the image again when `src` **changes**. Use
`imgProps.onError` or `imgProps.onLoad` for your own status reporting; their
handlers run alongside Avatar's internal fallback handling. The recovery demo
uses inline sample images to make both paths reproducible without network
access. Each subsequent failed-image test uses a distinct source string to ensure
that Avatar attempts another load instead of reusing a previously failed URL. It does not upload or persist any files.

For decoration, use `alt=""`; do not pass an empty name when the avatar is the
only way to identify a user. The `1em` fallback-icon dimensions in CSS are an
intentional relative size so icons track the token-controlled avatar font size,
not a hardcoded component size.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- If the avatar conveys identity, pass a meaningful `alt` (e.g. `"Jane Doe"`). This becomes the accessible name.
- If the avatar is purely decorative, pass `alt=""` so the entire avatar is hidden from assistive tech.
- When an image fails to load, the avatar uses `alt` as the accessible name for the fallback.
- When an image is present, the fallback content is hidden from screen readers to avoid duplicate announcements.

> **Note:**
> When providing a custom fallback (e.g. initials), ensure it is meaningful and readable,
> especially when the avatar represents a person or entity.
