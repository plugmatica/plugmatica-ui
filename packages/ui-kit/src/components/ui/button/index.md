---
title: Button
category: Data Input
description: Buttons trigger actions. Supports variants, sizes, icons, and a built-in loading state.
sidebar_position: 1
---

### Content guidance

`Button` uses tokenized fixed heights by default. For a deliberately multiline selectable row, opt into `multiline`; use `fullWidth` to fill the available row and `justify="between"` to separate leading and trailing content. Button sizes include padding and borders, including `asChild` anchors, with both stylesheet entrypoints. Link appearance, control font and dimensions are owned by Button, not a host reset. These props do not change action identity or execution. Ordinary action labels should remain single-line. Structured trigger content is allowed when it is deliberately sized to fit the selected control height (for example a compact two-line identity block in application chrome); use tight line-height and avoid content that makes the button exceed its size contract.

Buttons trigger actions. They support a variety of visual variants and semantic colors, along with sizes, icons, and a built-in loading state. A `fullWidth` single-line label truncates visually inside the available width while retaining its full accessible text; `multiline` opts into wrapping even for long unbroken content.

### Design Tokens

The Button uses its own component-level tokens:

- `--pm-btn-radius`: Controls the border radius.
- `--pm-btn-height-*`: Controls height for standard and explicitly compact sizes.
- `--pm-btn-padding-x-*`, `--pm-btn-icon-size-*`, `--pm-btn-gap`: Control spacing and icon geometry.
- `--pm-btn-solid-hover-opacity`, `--pm-btn-outline-hover-alpha`, `--pm-btn-filled-alpha`, `--pm-btn-filled-hover-alpha`, `--pm-btn-text-hover-alpha`: Control state intensity without changing semantic intent or default appearance.
- `--pm-btn-focus-ring` and `--pm-btn-disabled-opacity`: Preserve focus and disabled presentation.

### When to use

- For user-triggered actions such as save, refresh, submit, copy, or destructive operations.
- When an action needs a consistent semantic color, visual variant, size, or loading state.
- Use `action` for owner action behaviour. The compiler derives the public action identity from the semantic action reference; use `extension` only as a static identity-preservation/ambiguity escape hatch.

### API Highlights

- **Variant**: Controls the visual style (`solid`, `outlined`, `dashed`, `filled`, `text`, `link`).
- **Color**: Controls the semantic color intent (`default`, `primary`, `secondary`, `destructive`, `success`, `warning`, `info`).
- **Icons**: Use `leading` and `trailing` props for positioning.
- **Icon Size**: Use `iconSize` to decouple icon glyph size from the button chrome size.
- **Density**: Use `density="compact"` for tighter toolbar, top-bar, and plugin chrome actions.
- **Justify**: Use `justify` prop (`start`, `center`, `end`, `between`) to control internal alignment.
- **Structured actions**: `ActionDefinition` is the shared props-first description used by components such as Toolbar, PageHeader, EmptyState, and ErrorState. The definition contains stable identity, presentation, state, and data; execution stays on the owning component through `onAction`.
- **CopyButton**: A semantic `action` specialization. Clipboard work is its owner action and uses the same `action.click` lifecycle as Button; use `onCopied`/`onCopyError` for copy-specific outcomes rather than replacing the owner action.

### Extensibility

`Button` is the standard `action` semantic surface. Its `action.click` operation wraps owner execution and extension hooks; `content.before` and `content.after` are the stable contribution regions. `CopyButton` uses the same action lifecycle for its clipboard owner action.

### Examples

{{ src: "ui/button/demo/basic" title: "Basic variants" description: "Show common button variants aligned with your theme tokens." }}
{{ src: "ui/button/demo/sizes" title: "Sizes" description: "Button size presets for different UI densities." }}
{{ src: "ui/button/demo/shapes" title: "Shapes (Border Radius)" description: "Button shapes including default, round, and circle." }}
{{ src: "ui/button/demo/icons" title: "Icons, placement and RTL" description: "Compare leading, trailing and paired icons; toggle an RTL preview to confirm logical spacing and label alignment." }}
{{ src: "ui/button/demo/icon-only" title: "Accessible icon-only actions" description: "Named, focusable icon-only actions with actual local click feedback. Includes the accessible-name guidance previously duplicated by icon-accessibility." }}
{{ src: "ui/button/demo/compact" title: "Compact toolbar buttons" description: "Compact density for app chrome and plugin toolbars." }}
{{ src: "ui/button/demo/loading" title: "Controlled loading state" description: "Start and finish a local save to see spinner substitution, aria-busy and disabled interaction." }}
{{ src: "ui/button/demo/as-link" title: "Link styling vs. native navigation" description: "Compare a low-emphasis button action with asChild rendering a real fragment anchor." }}
{{ src: "ui/button/demo/copy-button" title: "Clipboard success and failure" description: "Copy sample values and observe successful writes or browser permission errors through callbacks." }}
{{ src: "ui/button/demo/owner-action" title: "Owner action result and error" description: "Observe onActionResult and onActionError with explicitly simulated local success and failure." }}
{{ src: "ui/button/demo/action-onclick" title: "Action and onClick" description: "Documents same-handler de-duplication when action and onClick intentionally reference the same function." }}
{{ src: "ui/button/demo/semantic-default" title: "Extension-aware by default" description: "Shows that the public Button is always the Plugmatica action component; runtime extension behaviour activates automatically when context exists." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Buttons should have a clear, descriptive label.
- Icon-only buttons must provide an accessible name with `aria-label` or `aria-labelledby`.
- Avoid relying on icons alone to convey meaning. Leading/trailing icon spacing and start-aligned labels follow the surrounding text direction, including RTL.
- When `loading` is `true`, the button is disabled and marked as busy for assistive technologies.
- `variant="link"` remains a button. Use `asChild` with an actual anchor when navigation semantics are needed.
- Use `onActionResult` and `onActionError` for owner lifecycle results; local demos do not persist data.

{{ src: "ui/button/demo/structured" title: "Structured selectable row" description: "Multiline full-width content with between alignment, real selection feedback and the ordinary Button click lifecycle." }}
