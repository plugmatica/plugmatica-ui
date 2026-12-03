---
title: Select
category: Data Input
description: A single-value selection control with optional local or server-backed search.
sidebar_position: 1
---

`Select` is Plugmatica's single-value selection control. Prefer declarative `options` for ordinary fields, and use the compound exports for custom groups and separators. `searchable` enables a Command/Popover-based search experience inside the same public `Select` API.

### When to use

- **Fixed options**: declarative `options`, with `defaultValue` or controlled `value` and `onValueChange`. `name` integrates standard Radix Select with native forms.
- **Local catalogue**: add `searchable`. Filtering matches `textValue`, plain-text labels, or option values. Rich labels should provide `textValue` for meaningful matching and trigger text.
- **Remote catalogue**: supply `searchValue`, `onSearchValueChange`, current `options`, and optionally `minSearchLength`, `loading`, `hasMore`, `onLoadMore`, and `loadingMore`. The caller owns query cancellation, paging and permission checks.
- **Grouped options**: use `SelectTrigger`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, and `SelectSeparator` in compound mode. Disable an unavailable `SelectItem` rather than silently omitting it.

Searchable result rows size to their contents. Titles and descriptions use normal line height with token-driven vertical padding; long labels truncate within the row rather than overflowing adjacent content.

### Examples

{{ src: "ui/select/demo/basic" title: "Basic form Select" description: "A registered Form.Select submits typed values directly to the local onSubmit callback." }}
{{ src: "ui/select/demo/searchable" title: "Local searchable Select" description: "Built-in local filtering, rich textValue labels, clear action and live selection feedback." }}
{{ src: "ui/select/demo/controlled-search" title: "Controlled / simulated remote search" description: "Delayed query responses, a minimum search length, paging and selected-label hydration; this is an explicitly local simulation." }}
{{ src: "ui/select/demo/sizes" title: "Control sizes" description: "Interactive sm/md/lg trigger comparison using the shared form-control scale." }}
{{ src: "ui/select/demo/grouped" title: "Grouped options" description: "Advanced compound composition with group labels, a separator and disabled choice." }}
{{ src: "ui/select/demo/with-placeholder" title: "Placeholder and validation" description: "No initial selection, accessible error feedback and a reset that restores the placeholder." }}

### Search behaviour and state

For a local collection, built-in filtering needs no server callback:

```tsx
<Select searchable options={options} aria-label="Customer" />
```

For server-backed collections, the caller supplies the current page and keeps the current selection available for trigger hydration:

```tsx
<Select
  searchable
  options={resultsIncludingCurrentSelection}
  value={selectedId}
  onValueChange={setSelectedId}
  searchValue={search}
  onSearchValueChange={setSearch}
  minSearchLength={2}
  loading={isLoading}
  hasMore={hasMore}
  onLoadMore={loadNextPage}
  aria-label="Customer"
/>
```

Opening the searchable popup focuses its input; `aria-controls` links the expanded trigger to its results list. The component does not fetch data or paginate by itself. When you use `onSearchValueChange`, **the supplied options are rendered as provided** rather than being filtered again by UI Kit. Keep the selected option in `options` when paging or changing queries so the collapsed trigger preserves its label. Only the caller can know how an ID maps to its label.

### Layout and direction

Trigger, dropdown and options include their borders and padding in sizing without Tailwind preflight. Searchable and standard triggers share the same font size presets and invalid border/focus treatment (`triggerProps={{ "aria-invalid": true }}`). Options wrap within the available popup width, and the selected indicator uses inline-start placement. Supply `dir="rtl"` on `Select` to mirror an explicitly directed control and its portalled popup, including searchable mode.

### Accessibility

- Provide a visible field label (with `triggerProps.id` or `aria-labelledby`), or `aria-label` when a visible label is impossible.
- The default Select uses Radix keyboard and screen-reader semantics. Searchable Select uses a combobox trigger and keyboard-navigable Command results; opening focuses the search input and `Escape` closes the popup.
- The searchable trigger's `aria-controls` is present only while its list is open. A disabled searchable field is omitted from native form submission, like a disabled regular select.
- The searchable mode uses a hidden input to submit `name` and `value`, but its `required` property is **ARIA state rather than native constraint validation**. Validate required searchable fields through the owning form before submission.
- Use `triggerProps` for `id`, blur events, invalid state and other trigger-level attributes. `aria-describedby` points to visible error/help content.

### API reference

<!-- AUTO_PROPS -->
