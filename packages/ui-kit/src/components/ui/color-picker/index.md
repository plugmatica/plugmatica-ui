---
title: Color Picker
category: Data Input
description: Accessible color selection from presets, hex text or the native color input.
sidebar_position: 1
---

Color Picker allows users to select a color from a predefined set of named presets or a custom hex value. Semantic state follows `value` / `defaultValue` / `onValueChange`.

### When to use

- To allow users to customize theme colors.
- In design tools or editors.

### Examples

{{ src: "ui/color-picker/demo/basic" title: "Uncontrolled color and live preview" description: "The trigger displays the selected swatch; the callback reports the selected hex value in local feedback." }}
{{ src: "ui/color-picker/demo/presets" title: "Custom brand palette" description: "Provide a six-color brand palette through the public structured presets API and observe the committed selection." }}
{{ src: "ui/color-picker/demo/disabled" title: "Disabled and re-enabled" description: "Lock every swatch, hex and native color activation path, then enable the same controlled picker locally." }}
{{ src: "ui/color-picker/demo/controlled" title: "Externally controlled color" description: "Set the selected color from outside the picker and observe how value and onValueChange stay synchronized." }}
{{ src: "ui/color-picker/demo/named-swatches" title: "Named swatches and arrow navigation" description: "A small accessible palette with descriptive names, arrow/Home/End focus movement, and displayed selection." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Presets use the structured `{ value, label }` shape so a visual swatch always has a human-readable accessible name.
- The active swatch exposes `aria-pressed`; the trigger announces the current color value.
- Custom hex and native color controls are labelled, and disabled state blocks every activation path and closes an open picker.

### Interaction and tokens

`value` / `onValueChange` allow a parent to own selection; `defaultValue` provides an uncontrolled starting value. In a form, the consumer must decide when to validate and persist the emitted hex string. The text input allows partial hex text while editing (for example `#4a`); commit validation is the caller's responsibility. The native color input emits complete browser color values.

- Every preset is a `{ value, label }` pair. The default 80 entries are selectable **user-domain colors**, not design-system theme colors; they must not be remapped to UI chrome tokens.
- The swatch grid keeps native button Tab navigation and adds Arrow keys and Home/End to move focus without activating a swatch. Enter/Space performs selection. Horizontal keys follow the popover's resolved LTR/RTL direction, including after portalling.
- `--pm-color-picker-grid-columns` controls the desktop 8-column grid; `--pm-color-picker-grid-columns-compact` controls the six-column narrow-viewport arrangement. These are visual layout defaults, not selected color tokens.
- The popover respects Radix available width and height, and all dimensions continue to use the existing control/popover design tokens. Trigger, swatch, preset and native color-input boxes include their borders without a global reset. The trigger itself is the visual color preview. No density default changes were made.

**Verification boundary:** compiled native-CSS fixtures exercise sizing and RTL, not an actual mounted Popover, browser color chooser, keyboard focus trap or screen reader. React/Vitest/AT acceptance is still required.
