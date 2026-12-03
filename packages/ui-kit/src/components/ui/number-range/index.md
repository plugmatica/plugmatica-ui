---
title: Number Range
category: Data Input
description: Select ordered numeric bounds with two connected NumberInput controls.
sidebar_position: 1
---

Number Range provides a pair of inputs for selecting a minimum and maximum value using the standard `value` / `defaultValue` / `onValueChange` semantic-state contract.

### When to use

- For price filters.
- To define any numerical range (e.g. dimensions, quantity).

The two fields each have +/- steppers and commit their typed values on blur or Enter. The first is limited by the current maximum; the second is limited by the current minimum. A group-level `aria-label` supplies contextual names for both inputs. The `min` and `max` props set hard limits. When the containing range is 16rem wide or narrower, the component stacks the minimum and maximum fields with the separator between them. This preserves space for the editable numbers and both steppers without caller styling. At wider sizes, the fields share a row.

### Examples

{{ src: "ui/number-range/demo/basic" title: "Controlled price filter" description: "Two values update one controlled price range and a live local results preview." }}
{{ src: "ui/number-range/demo/uncontrolled" title: "Uncontrolled initial values" description: "Keep internal state, observe commits and reset by remounting with a new key." }}
{{ src: "ui/number-range/demo/states" title: "Bounded and disabled values" description: "Compare enforced numeric limits with a separately lockable range." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Minimum and maximum are separate native-style number inputs with distinct accessible names. Supply `aria-label` on the range to derive contextual names such as “Price minimum” and “Price maximum”.
- Disabled state applies to both controls and standard numeric input keyboard behavior is preserved.
