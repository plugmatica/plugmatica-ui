---
title: Pagination
category: Navigation
description: Controlled, 1-based navigation through pages of data with responsive page ranges and compact navigation.
sidebar_position: 1
---

`Pagination` is a controlled navigation component. The host application owns the **1-based** `page`, `total` result count and `pageSize`; `onPageChange(nextPage)` requests a change but does not load records, mutate the data or update the `page` prop for you.

### When to use

- Paginated result lists or tables with a known total, or remote pages with an unknown count.
- Search results where the current page is loaded separately by the host.
- Long result sets whose visible page range should remain bounded with an ellipsis.

### Examples

{{ src: "navigation/pagination/demo/basic" title: "Paging real content" description: "The controlled page changes the rendered list. The example dataset is local and does not simulate a backend fetch." }}
{{ src: "navigation/pagination/demo/complex" title: "Ellipses and page size" description: "Use a larger result set to inspect the abbreviated range, then change page size and observe the deliberate reset to page one." }}
{{ src: "navigation/pagination/demo/boundaries" title: "First and last page" description: "Jump to the boundaries and verify which previous/next button is disabled, while page numbers remain interactive." }}
{{ src: "navigation/pagination/demo/single-page" title: "One page versus empty data" description: "Toggle hideOnSinglePage and zero results to see when the nav is displayed or removed." }}

### API and state contract

- `total` is the number of **items**, not pages. `pageSize` is items per page. Both are normalized to nonnegative totals and a positive integral page size.
- `page` and callbacks are **1-based**; out-of-range and non-finite values are clamped for rendering. Keep your own state in sync with data changes.
- `hideOnSinglePage` suppresses a one-page nav; empty data remains hidden by default. Set `showWhenEmpty` to show disabled controls and the page-size selector for an empty result set.
- `pageCount` explicitly overrides the count derived from `total`; `pageCount={-1}` represents an unknown remote total. In this case, numbered links are omitted, the status displays `?`, and the last-page jump is disabled. Next requests the next page without guessing the remote total.
- `variant="compact"` uses arrow controls and a localized page status; numbered mode remains the default. `showFirstLast` adds boundary jumps and `showPageStatus` includes a status in numbered mode.
- Supply `onPageSizeChange` to enable the page-size selector, optionally with `pageSizeOptions`. The valid current size is included even if it is not in the list. The host decides whether to reset or retain the current page; DataTable delegates to TanStack's existing pagination state policy.

```tsx
<Pagination total={240} page={page} pageSize={pageSize}
  onPageChange={setPage}
  onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
  pageSizeOptions={[10, 20, 40]} showFirstLast showPageStatus />
```

- Previous and Next are native disabled buttons at the edges; the active page has `aria-current="page"`. Ellipses signify omitted page numbers and are not page-jump buttons.
- Only nearby pages plus the first/last are rendered, even if the data set contains millions of pages.
- Narrow **container** widths hide text labels and secondary neighbours while retaining the current, first, last and arrow controls. Extremely constrained hosts can scroll horizontally rather than overlap targets; the parent container decides width. This is not a global viewport media query.

### Styling and token overrides

Visual decisions are owned centrally by `component-tokens.css`, including `--pm-pagination-item-size`, `--pm-pagination-gap`, `--pm-pagination-item-fg`, hover/active/focus roles, `--pm-pagination-link-gap`, `--pm-pagination-item-padding-inline`, `--pm-pagination-item-padding-inline-narrow`, `--pm-pagination-icon-size` and `--pm-pagination-ellipsis-fg`. No new compact density preset is introduced here.

To change only Pagination without resizing global primitives, scope component tokens to an ancestor:

```css
.my-results {
  --pm-pagination-item-padding-inline: var(--pm-space-4);
  --pm-pagination-item-padding-inline-narrow: var(--pm-space-2);
  --pm-pagination-icon-size: var(--pm-indicator-4);
  --pm-pagination-ellipsis-fg: hsl(var(--pm-muted-foreground));
}
```

The existing `--pm-datatable-page-size-trigger-width` and `--pm-datatable-page-size-content-width` tokens remain supported by the shared page-size selector as minimum widths. The popup minimum also respects the trigger width and available viewport space. For popup token overrides, use the theme root (the Select content is rendered in a portal).

The narrow layout uses container thresholds at 30rem and 20rem; these are technical responsive compaction boundaries, recorded in the ticket's exception register. Test the actual host width and zoom level before approving a new density default.

### Accessibility

- The component renders a labelled `<nav>` around a list of native buttons; the selected page has `aria-current="page"`.
- The component emits localized names for Previous, Next and every numbered page. The visual ellipsis has an accessible "More pages" description and is not interactive.
- Previous and Next are truly `disabled` at the appropriate boundaries; focus-visible styling uses the shared focus token.
- Labels are visually compacted inside small containers, but the full accessible names remain on the controls.
- RTL changes list order through CSS directionality; the arrow glyph directions are mirrored within an RTL nav.

### API reference

<!-- AUTO_PROPS -->
