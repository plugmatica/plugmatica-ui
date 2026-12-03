---
title: Icons
category: Foundations
description: Lucide icon namespace, dynamic name resolution and accessible fallbacks.
sidebar_position: 1
---

The UI kit re-exports `lucide-react` through `Icons` and provides a runtime
`Icon` resolver for names from plugin manifests or configuration. Use the
`Icons` namespace when an icon is known at compile time and `Icon` for dynamic
names. For buttons, place icons in the `leading` or `trailing` slot.

### Usage

```tsx
import { Button, Icon, Icons, Stack, Typography, hasIcon } from "@plugmatica/ui-kit";

export function Example() {
  const known = hasIcon("file-spreadsheet");
  return (
    <Stack gap="sm" align="start">
      <Button leading={<Icons.Search aria-hidden="true" />}>Search</Button>
      <Icon name="FileSpreadsheet" />
      <Icon name="file-spreadsheet" size={24} />
      <Icon name="UnknownPluginGlyph" fallbackIcon="CircleHelp" />
      <Icon name="UnknownPluginGlyph" fallbackIcon={null} />
      <Typography.Text size="sm">{known ? "Spreadsheet icon available" : "Unknown icon"}</Typography.Text>
    </Stack>
  );
}
```

Use the default 16 px icon size for routine labels. `size` is the Lucide SVG
size prop; supply it to override the default. The default size is an actual SVG
attribute, independent of utility CSS. For semantic strokes, use `tone` (default,
muted, primary, success, warning, danger or info). Without `tone`, icons inherit
`currentColor`; an explicitly supplied Lucide `color` takes precedence. Buttons
continue to control their icon-slot size using their existing `iconSize` prop.

`resolveIcon(name)` returns a named Lucide glyph component or `null` and
`hasIcon(name)` checks availability. Exact Lucide names and basic hyphen,
underscore or spaced casing recovery are supported (for example,
`file-spreadsheet` → `FileSpreadsheet`). Unknown names render the default
`Circle` fallback unless you supply another valid `fallbackIcon`, use
`fallbackIcon={null}` to suppress rendering, or supply `renderFallback` to
render your own content. Helper exports and the generic Lucide `Icon` renderer
are not valid glyph names. Custom fallback content is owned by the caller and
must provide its own accessible text if meaningful.

### Icon Gallery

Search the complete public icon set and copy the matching UI Kit JSX directly.

<!-- AUTO_ICON_GALLERY -->

### Examples

{{ src: "ui/icons/demo/named" title: "Static exports and runtime names" description: "Compare a compile-time Icons export with a name selected from local runtime configuration; changing the selection updates the SVG." }}
{{ src: "ui/icons/demo/recovery" title: "Name recovery and controlled fallback" description: "Edit a plugin-style name to see case recovery, hasIcon feedback, unknown-name fallback and deliberate suppression with fallbackIcon null." }}
{{ src: "ui/icons/demo/accessibility" title: "Accessibility and custom fallback" description: "Compare a decorative icon with a labeled meaningful SVG, then toggle an unknown name to exercise a custom text fallback." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Decorative icons default to `aria-hidden="true"`, and this decision takes precedence even if an external SVG prop requests `aria-hidden={false}`; keep the adjacent label
  visible so the icon is not the sole source of meaning.
- A meaningful standalone icon should set `decorative={false}`, `role="img"`
  and an accessible name (`aria-label` or `aria-labelledby`).
- A `renderFallback` callback renders **your own** node rather than a Lucide
  SVG. Its accessibility semantics are therefore the caller's responsibility.
- An SVG icon does not provide a keyboard action. Wrap it in an accessible
  button or link when an interactive action is needed.
