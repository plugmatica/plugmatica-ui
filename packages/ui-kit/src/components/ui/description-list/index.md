---
title: Description List
category: Data Display
description: Description List displays term-description pairs for structured metadata.
sidebar_position: 1
---

Description List (`DescriptionList`) is a component designed to display structured data, metadata, or entity details in pairs of labels and values.

### When to use

- To display detailed information about an entity (e.g., user profile details).
- To show configuration summaries or metadata.
- To present read-only data in a structured, accessible format.

The `zebra` option alternates a semantic surface blended from the muted and border roles, providing clearer row separation on Card and application backgrounds in both themes. Override `--pm-description-list-zebra-bg` for intentional theme customization.

### Examples

{{ src: "ui/description-list/demo/basic" title: "Basic usage" description: "Basic horizontal description list with fixed label width." }}
{{ src: "ui/description-list/demo/vertical" title: "Vertical layout" description: "Vertical layout with label above the value." }}
{{ src: "ui/description-list/demo/columns" title: "Columns and spans" description: "Change the requested column count while comparing numeric and full-row spans." }}
{{ src: "ui/description-list/demo/visuals" title: "Status, zebra and dividers" description: "Toggle striping and dividers independently; meaning remains available via screen-reader text." }}
{{ src: "ui/description-list/demo/density" title: "Densities (Compact)" description: "Default vs Compact density modes." }}

### Layout

`DescriptionList` owns its metadata layout directly. Use `columns={2}` (up to four columns) instead of wrapping individual entries in a separate Grid. Set `span` on an item when a value needs more room; `span="full"` is useful for URLs, notes, messages, or other wide values. Numeric spans are clamped to the configured column count.

Horizontal label/value pairs remain horizontal in ordinary cards and only stack in genuinely narrow containers. Long/unbroken labels wrap rather than pushing values out of the component, and the label-to-value inset follows the inline-end direction in RTL. Multi-column lists also collapse each item to the full list width at that narrow-container breakpoint.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Uses semantic `<dl>`, `<dt>`, and `<dd>` elements.
- Status indicators include localized screen-reader text, so status is not communicated by color alone.
- Rows are read-only presentation and do not gain interactive hover affordance. The demo controls change the component's props; the description rows themselves are not buttons.
- Ensure that the labels (`dt`) are descriptive and unique within the list.
- If the list is particularly long, consider grouping items or using headings.
