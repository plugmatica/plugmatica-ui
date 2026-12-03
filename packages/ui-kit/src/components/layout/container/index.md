---
title: Container
category: Layout
description: Responsive, horizontally centered content with governed width limits and gutters.
sidebar_position: 1
---

`Container` is a **neutral `div` wrapper** that centers its contents and applies a maximum width and responsive horizontal gutters. It does not create a landmark, own a page heading, or change the meaning of nested content. Use `Page` when you need Plugmatica's semantic top-level extension surface.

### When to use

- Center readable articles and settings pages within large host regions.
- Constrain dashboard sections without giving children new semantic roles.
- Use `size="full"` when the region should fill the available width while keeping normal gutters.

### Usage

```tsx
import { Container, Stack, Typography } from "@plugmatica/ui-kit";

export function AccountSummary() {
  return (
    <Container size="lg" padding="md">
      <Stack gap="sm">
        <Typography.Text as="h1" size="xl" weight="semibold">Account overview</Typography.Text>
        <Typography.Text as="p">The container centers this content.</Typography.Text>
      </Stack>
    </Container>
  );
}
```

### Width and padding contract

| Prop                 | Defaults | Effect                                                                                                                                                                                                    |
| -------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`               | `lg`     | `sm` (36rem), `md` (48rem), `lg` (56rem), `xl` (72rem), or `full` (no maximum). These limits include gutters because Container uses `box-sizing: border-box`. It can shrink within a flex or grid region. |
| `padding`            | `md`     | **Vertical block padding only:** `none`, `sm`, `md`, or `lg`.                                                                                                                                             |
| `className`, `style` | —        | Standard native `div` overrides, forwarded together with refs and ordinary HTML attributes.                                                                                                               |

Horizontal gutters are independent of the `padding` prop. They use `--pm-container-padding-x` by default (currently 20px) and `--pm-container-padding-x-compact` at viewport widths up to 48rem (currently 12px). Vertical presets use `--pm-container-padding-y-{sm,md,lg}`; `sm` and `md` currently both resolve to 16px, but have distinct component tokens. `none` uses zero vertical padding. The current width caps and gutters are defaults, not hardcoded dimensions in the component; token overrides can change them.

If the surrounding preview pane is narrower than several width caps, those sizes naturally render at the **same actual width**. Use a wide host to compare their maximum widths; do not add arbitrary width declarations to Container itself. `size="full"` still retains the responsive horizontal gutters.

### Examples

{{ src: "layout/container/demo/basic" title: "Centered content composition" description: "Compose centered content with public Card, Stack, Typography and a keyboard-operable Collapsible." }}
{{ src: "layout/container/demo/sizes" title: "Responsive width limits" description: "Select among all five width caps and observe the measured rendered width within the available documentation pane." }}
{{ src: "layout/container/demo/padding" title: "Vertical padding presets" description: "Change each vertical padding preset live, and see why horizontal gutters are independent of the padding prop." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Container itself is not interactive and does not create a semantic landmark. Wrap it in an appropriate `<main>`, `<section>` with a relevant accessible name, or other semantic owner when necessary.
- Preserve a meaningful heading order and natural keyboard sequence inside it; regular child controls remain keyboard accessible.
- Avoid adding duplicate nested `<main>` elements when a page already provides a primary landmark.
- The width presets and gutters do not change text semantics; verify long strings and content that cannot wrap in your own layout.
