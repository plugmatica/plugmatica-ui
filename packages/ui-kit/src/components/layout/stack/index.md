---
title: Stack
category: Layout
description: Flexible one-dimensional layouts with governed spacing and accessible composition.
sidebar_position: 1
---

`Stack` arranges children in a flex column (default) or row. It uses the shared UI Kit spacing scale and doesn't make a visual card, navigation landmark or list on its own. `HStack` is a row-only shortcut with the same other props.

### When to use

- Use a **column Stack** for groups of related fields, help text and feedback. Columns stretch children across the available width by default. Use `align="start"` for a content-sized column or a nested row for an individual content-sized action.
- Use a **row Stack/HStack** for toolbars, tags and inline actions. Rows default to `align="start"`; set `align="center"` when controls need their centers aligned.
- Use `wrap` when a row should reflow onto multiple lines, rather than clipping children on narrow screens. `Stack` does **not** expose breakpoint-specific direction props. For changes between one- and two-dimensional layout, prefer `Grid` or an explicit host rule in the appropriate CSS layer; a Tailwind `md:flex-row` utility alone may not override Stack's component-layer `flex-direction`.
- Use nested stacks to combine a form column with local action rows. Use semantic form controls and landmarks _inside_ Stack; Stack renders a plain `div`.

### API and layout rules

| Prop                                  | Default                               | Purpose                                                                                                                                                                              |
| ------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `direction`                           | `"column"`                            | Main axis (`"row"` for horizontal). `HStack` always sets `"row"`.                                                                                                                    |
| `gap`                                 | `"md"`                                | `none` / `xs` / `sm` / `md` / `lg` / `xl`. Defaults to 12px through `--pm-stack-gap-md`.                                                                                             |
| `align`                               | `"stretch"` (column), `"start"` (row) | Cross axis: `start`, `center`, `end`, `stretch`, `baseline`.                                                                                                                         |
| `justify`                             | `"start"`                             | Main axis: `start`, `center`, `end`, `between`, `around`, `evenly`.                                                                                                                  |
| `wrap`                                | `false`                               | Wraps a row's items; wrap may still be needed with width constraints.                                                                                                                |
| `fullWidth`                           | `false`                               | Sets logical inline size to 100%; includes token padding in the total width in **both** stylesheet entrypoints.                                                                      |
| `width`                               | Unset                                 | Explicit width in CSS pixels (number) or CSS length; bounded by available inline space. Explicit width takes precedence over `fullWidth`; `style` remains the consumer escape hatch. |
| `height`                              | Unset                                 | Explicit block height in CSS pixels or CSS length for bounded layouts. Explicit consumer `style.height` takes precedence.                                                            |
| `grow` / `shrink`                     | `false`                               | `grow` fills available flex space and implies `shrink`; `shrink` sets `min-inline-size: 0` and `min-block-size: 0` for long content and bounded flex layouts.                        |
| `padding` / `paddingBlock` / `indent` | Unset                                 | Shared token spacing; block padding overrides those sides of `padding`, and `indent` overrides the **logical inline-start** side (RTL-aware).                                        |

`gap="none"` is a zero-gap technical value; the other gap sizes map to the governed `--pm-stack-gap-{xs,sm,md,lg,xl}` component aliases, which in turn reference the foundation's `--pm-space-*` scale. This preserves the shared spacing scale while allowing a Stack-only scoped override. Optional `padding`, `paddingBlock` and `indent` use the approved primitives directly; no new padding scale is introduced.

### Sizing children

Stack alignment controls the cross axis, not the size of the Stack itself. A column defaults to `align="stretch"`, restoring predictable form and content widths. An explicit `align="start"` keeps children content-sized; a child with `fullWidth` still fills the available width. Use a nested row for an individual action in an otherwise stretched column. In a row, stretching affects height rather than width. Stack includes its padding in its box size and respects the available inline width without a utility class.

```tsx
<Stack gap="md" align="start">
  <Button>Continue</Button>
  <Button fullWidth>Save</Button>
</Stack>

<Stack gap="md">
  <Input aria-label="Name" />
  <Stack direction="row">
    <Button>Submit</Button>
  </Stack>
</Stack>
```

**Migration from 0.1.1:** the original 0.1.0 column default is restored. Add `align="start"` wherever you intentionally depended on the 0.1.1 content-sized column default. Existing explicit alignment and `HStack` defaults are unchanged. `fullWidth` on Stack sizes the Stack itself, not all of its children.

### Examples

The previews below are local: their state stays on the page and **does not persist to a backend**. The rendered controls respond to pointer and keyboard input, and the source beside each preview is the example code.

{{ src: "layout/stack/demo/basic" title: "Column fundamentals" description: "Compare explicit content-sized alignment, a full-width action, and the default stretched column with a nested action row." }}
{{ src: "layout/stack/demo/horizontal" title: "HStack and wrapping" description: "Toggle wrapping to see a filter row reflow on narrow surfaces or become horizontally scrollable." }}
{{ src: "layout/stack/demo/alignment" title: "Align versus justify" description: "Choose cross-axis and main-axis positioning and watch three differently sized items respond." }}
{{ src: "layout/stack/demo/constrained" title: "Constrained content and disclosure" description: "Inspect a long identifier without losing the action: grow, shrink, fullWidth, block padding and logical indent." }}
{{ src: "layout/stack/demo/nested" title: "Nested settings composition" description: "Change labelled switches, then save or discard a browser-local draft with honest status feedback." }}

### Scoped tokens and styling precedence

Override a component gap alias on **one Stack or one containing region**. This changes the named gap preset without changing another component that consumes the same foundation primitive:

```tsx
import type * as React from "react";
import { Stack } from "@plugmatica/ui-kit";

<Stack gap="md" style={{ "--pm-stack-gap-md": "20px" } as React.CSSProperties}>
  <span>First</span>
  <span>Second</span>
</Stack>;
```

The default medium gap remains `var(--pm-space-3)` (12px in the current standard theme). The inline custom property is a _consumer override_, not a new library default. The aliases work in both light and dark themes, and in `styles.css` and `components.css`. To override a single instance with a custom gap outside the preset scale, the normal DOM `style={{ gap: ... }}` takes precedence. Avoid overriding raw foundation spacing tokens on a large ancestor unless all descendants should inherit that spacing change. Because Stack styles are published in the `components` cascade layer, utility classes such as `gap-8` can lose to Stack's `data-gap` selector; prefer the `gap` prop, a scoped Stack token alias, or an explicit inline `style` override.

If space is constrained, pair `grow` and `shrink` on the text **Stack**, not on the button. For a row, set `wrap` if the components themselves need a second line. `justify="between"` distributes _free space_: it does not create margins, and won't have a visible effect when the children already fill their entire main axis.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Stack is structural and does **not** create list, form or navigation semantics. Use semantic child controls and labels (`Switch`, `Button`, lists, headings) as appropriate.
- CSS flex alignment and wrapping preserve **DOM order**, which must still match the meaningful reading and keyboard order. Don't use visual justification to conceal an inaccessible reading sequence.
- When actions change content, expose state or status (`aria-pressed`, `aria-expanded`, `role="status"`) on the controls/content, as the corresponding demos do.
- Test long labels and translations at narrow widths and 200% zoom. For rows that cannot wrap, contain overflow with an explicit scroll region rather than clipping interactive controls.
- For logical indentation in RTL content, `indent` follows inline-start, unlike a fixed left padding utility.
