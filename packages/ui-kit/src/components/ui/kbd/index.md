---
title: KBD
category: Data Display
description: KBD is a stylized component for displaying keyboard shortcuts and hotkeys.
sidebar_position: 1
---

Use `Kbd` to _display_ keyboard shortcuts next to menu actions, documentation, and keyboard-help panels. It is a non-interactive, presentational `<kbd>` element. **Kbd does not handle keyboard input or register shortcuts**: attach `onKeyDown` (or your application's shortcut manager) to an appropriate interactive owner.

### When to use

- Show a shortcut alongside an action while keeping the action itself focusable and clickable.
- Document a multi-key combination that users can learn without triggering the action.
- Do not use `Kbd` to register a shortcut or replace a button/menu item.

### Examples

{{ src: "ui/kbd/demo/basic" title: "Action Hints" description: "Individual keycaps alongside real actions, with local feedback. Kbd itself is not a button." }}
{{ src: "ui/kbd/demo/combinations" title: "Combinations and Keyboard Handling" description: "Split strings, custom separators, explicit key arrays and a focusable shortcut-practice region." }}
{{ src: "ui/kbd/demo/sizes" title: "Sizes and Long Labels" description: "Relative sm/md/lg keycaps and safe horizontal scrolling in a constrained host." }}
{{ src: "ui/kbd/demo/variants" title: "Semantic Variants" description: "Seven visual variants and a controlled preview selector; variants affect appearance only." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- `autoParse` defaults to `true`: **string** children are split by `separator` (default `+`). A single key is the root keycap; combinations render independent nested keys in a transparent semantic wrapper. Whitespace around individual pieces is trimmed; the separator is visible between them.
- Custom string separators work with `separator="-"`. An empty separator is treated as one unparsed keycap, not as a request to split every character. Use `keys={["Ctrl", "+"]}` for explicit combinations that contain the separator as a literal key. The explicit array takes precedence over children; `separator` still controls the displayed separator. Existing manually supplied semantic children remain supported with `autoParse={false}`.
- `size` supports `sm`, `md` and `lg`; `variant` supports `default`, `primary`, `secondary`, `success`, `warning`, `danger` and `info`. They style single, parsed and manual keys consistently without creating actions. Scoped native-element styling prevents ordinary prose CSS from painting an enclosing keycap or replacing semantic colors.
- For symbols and abbreviations, provide a readable `aria-label` (for example, `aria-label="Command plus K"`) **when needed**; make sure labels match the real registered shortcut. The rendered `<kbd>` element is not keyboard-focusable by default, and should not be presented as an interactive button.
- `Kbd` intentionally uses `pointer-events: none`; place it **inside or beside** an interactive owner (button/menu item) rather than attempting to handle clicks on the keycap. Where labels or key combinations are long, give the _host container_ an appropriate width and a horizontal `ScrollArea` rather than clipping the text. For **one unusually long keycap** where wrapping is preferable, opt in with `wrap` on `Kbd`; this preserves the existing default horizontal-scroll contract.
- The combinations demo attaches `onKeyDown` to an explicitly focusable region. This is **local example logic**, not a built-in keyboard shortcut system; browsers and operating systems may reserve certain combinations.
