---
title: Mentions
category: Data Input
description: Mention textarea with caret-aware suggestions and keyboard selection.
sidebar_position: 1
---

Mentions allow users to tag or reference other entities within a text input.

### When to use

- In comments or chat interfaces.
- To reference team members or projects in tasks.

### Examples

{{ src: "ui/mentions/demo/basic" title: "Basic Mentions" description: "Uncontrolled mention editor; choose a person from the list beneath the textarea." }}
{{ src: "ui/mentions/demo/controlled" title: "Controlled mentions" description: "Parent owns the value; external Insert/Clear actions update it." }}
{{ src: "ui/mentions/demo/search" title: "Custom prefix and search" description: "Use # triggers and consumer-owned filtering with a visible query/result count." }}
{{ src: "ui/mentions/demo/interaction" title: "Mention interaction" description: "Edit @al in the middle of a sentence; test caret replacement, disabled option and focus." }}
{{ src: "ui/mentions/demo/async-search" title: "Consumer-owned search state" description: "Simulated delayed local-directory lookup, loading, empty results and cancellation." }}

### API reference

<!-- AUTO_PROPS -->

### API contract

- Semantic text state follows `value` / `defaultValue` / `onValueChange`.
- With local `options`, Mentions filters suggestions by label/value as the user types so stale non-matches are not shown. The active query follows the **editing caret**, including mid-sentence insertion; the suggestion popover is anchored beneath the textarea, not to the caret pixel position. `Enter` accepts the active filtered option.
- `onSearch(query)` switches suggestion matching to consumer-owned search: plugins own remote fetching, caching, retries, and the returned option set.
- `searchPending`, `loadingState`, and `emptyState` render consumer-owned suggestion lifecycle state without adding a networking layer to the component.
- `trigger` defines the mention character; it must be a non-empty, non-whitespace string.

### Accessibility

- The textarea exposes the suggestion popup as an ARIA listbox and tracks the active option with `aria-activedescendant`.
- Use `ArrowUp` and `ArrowDown` to move through suggestions, `Home`/`End` to jump to the first/last enabled option, `Enter` to select, and `Escape` to close the popup.
- Pending blur-close work is cancelled on refocus, selection, disabling, and unmount so focus transitions cannot fire stale updates.
- Mouse or keyboard selection inserts at the active caret position and preserves text after it; the popup itself is anchored to the textarea. `aria-activedescendant` is only present while its referenced option exists, including during loading.
- Disabled options are announced as unavailable and cannot be activated. Keep option labels concise and provide an accessible label for the textarea through surrounding form markup or native ARIA props.

### Layout and positioning

The suggestions are anchored to the **textarea wrapper**, not the text caret. The popup respects logical inline positioning in RTL and its width is capped at the available editor width. For extremely tall or clipped host regions, provide a scrollable host or a more suitable overlay pattern.
