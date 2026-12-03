---
title: DataTable
category: Data Display
description: A semantic, extension-aware data table powered by TanStack Table with controlled state contracts for client- and server-driven data.
sidebar_position: 1
---

`DataTable` owns table presentation and interaction state. It does **not** fetch, cache, retry, or transport data. Plugins keep those concerns in their query/data layer and feed controlled sorting, filtering, pagination, rows, loading, and error state into the table.

### When to use

- For sortable, filterable, selectable, paginated, or server-driven record collections.
- When a plugin needs stable row/column identity and standard table extension points.
- When the data/query layer should remain owner-controlled while the UI-kit owns table interaction and presentation.

Use simpler semantic content or `DescriptionList` for small read-only key/value summaries rather than forcing them into a table.

### Extensibility

`DataTable` is a standard `table` surface. Columns, row actions, selection actions and toolbar actions use stable ordered collections; `refresh`, `export`, `row.select`, `sort.change`, `filter.change`, and `pagination.change` are semantic operations. Owner data fetching remains outside the table. Column contributions are structural for the surface and are not re-resolved merely because a remote query replaces the current row page; contributed `renderCell(row)` receives each current row when it renders.

### State ownership

- Uncontrolled sorting, filtering, selection, pagination, column visibility/order, and sizing use TanStack Table defaults/internal state.
- Control any slice through `state` plus the matching `on…Change` callback. A controlled slice does not replace unrelated internal state.
- For server-driven data use `manualSorting`, `manualFiltering`, and/or `manualPagination` together with controlled state. Use a finite `pageCount` when the server knows the total number of pages; `pageCount={-1}` explicitly signals unknown remote totals. The footer then shows a question mark rather than a negative page count and disables **Last page**. The page-size menu includes any current positive integer size even when it is outside the five standard presets (for example, an initial size of 5).
- With `manualPagination` and a reported `rowCount` (without an explicit `pageCount`), loaded records establish a lower bound on the count used by TanStack and the shared pagination footer. A stale zero total cannot turn a loaded page into "Page 0 of 0". Explicit page counts, including `-1`, take precedence; an empty page does not imply additional records. The owner remains responsible for fetching and correcting the remote total.
- `loading` is visual state only. There is intentionally no loader/fetch callback on DataTable.

### Row identity and selection

Provide `getRowId` whenever rows have a stable business identifier. Index-based identity is unsafe when server refreshes, sorting, filtering, or pagination can replace/reorder row objects. Selection then remains attached to the business row rather than its previous array position.

When at least one row is selected, DataTable renders a selection bar immediately above the table viewport. The selected-row summary lives there rather than in pagination. A built-in **Clear selection** action is always available on the right, beside any contributed `selection.actions`, so selection can be dismissed without returning to the header checkbox.

`DataTable` is semantic by construction. Its standard columns/actions are the public extension model; implementation-only tabular UI should use lower-level presentational building blocks rather than disabling the table surface.

### Extension operations

DataTable exposes `refresh`, `export`, `row.select`, `sort.change`, `filter.change`, and `pagination.change` through the semantic operation runtime. Sorting, filtering, and pagination can therefore be validated, rewritten, cancelled, or replaced before owner state changes. Loading remains page/query state rather than an extension operation. There is no standard bulk-action operation until the component has a first-class owner bulk-action execution model.

### Width, height, and row actions

Visible columns use `columnLayout="fill"` by default. Column `size` values act as preferred relative weights, so ordinary data columns divide the available width. Utility columns such as selection and row actions do not absorb automatic fill; selection stays fixed, while row actions start compact but may still be resized manually. Use `columnLayout="content"` when a horizontally scrolling, fixed-size table is intentional. Extension columns participate in the same sizing model and may provide `size`, `minSize`, and `maxSize`.

Non-virtualized tables are content-height by default and therefore stop after the final rendered row. Virtualized tables retain the token-driven viewport height required for scrolling/measurement.

Use declarative `rowActions` for common first-party commands such as Open/Edit/Enable/Disable; keep `renderRowActions` for custom presentation. They are composed before contributed `row.actions`, so owner and extension actions share one stable actions column instead of competing columns. Merely giving DataTable an `extension` key does not reserve an empty actions column; the utility column appears only when owner or runtime row actions actually render. Set `rowActionsMode="menu"` for dense list pages where the complete owner + extension action set should live behind one ellipsis trigger. Menu mode uses the UI-kit's `DropdownMenu` interaction contract rather than a generic popover: direct owner/contributed action elements are adapted to menu items so arrow-key navigation, roving focus, dismissal, disabled-state handling, and focus restoration are consistent without a second plugin API. Return one interactive action element per direct child (fragments are supported). Inline mode renders up to `maxInlineActions` (default 3) in resolved owner/contribution order, followed by a keyboard-accessible ellipsis menu for the remainder. Hidden declarative commands are excluded before counting; disabled commands still occupy their ordered position. Set the limit to 0 or use `rowActionsMode="menu"` to show only the menu. Direct actions and fragments are counted; an arbitrary custom component remains one action. The column starts at a bounded width and remains manually resizable; long labels and unusually narrow columns may wrap. Ordinary tables do not reserve an unused vertical scrollbar gutter; virtualized tables retain stable gutter geometry. Legacy Button-based commands are start-aligned when adapted into the menu. Declarative commands also require unique _effective extension identities_: explicitly assigning the same extension to distinct action keys is invalid, because it would collapse their semantic action identities.

Application filters use `facetedFilters`, not `renderCustomToolbar`. Mark only the highest-frequency facets with `quick: true`; DataTable promotes at most three into the primary control row and keeps the complete filter set in a dedicated right-hand **Filters** sheet. Facets are multi-select by default; use `selectionMode: "single"` when the backing query accepts one value for that dimension. For large or remote option sets, provide `search` on the facet definition. The search value is controlled by the owner, so changing it can issue a bounded server query while DataTable renders only the returned options; selected labels are cached as result pages change. Set `search.minSearchLength` when the remote catalogue should not be enumerated until the user enters enough search text; DataTable shows the same standard minimum-character hint used by searchable Select. DataTable owns the exact-value facet predicate for these columns, so consumers do not need to add array-aware `filterFn` implementations. Likewise, `enableAdvancedFiltering` owns its operator predicate (`contains`, `equals`, `startsWith`, `endsWith`, `gt`, `lt`) for non-faceted filterable columns. Set `columnDef.meta.advancedFilterPlacement` to `"header"`, `"panel"`, `"both"` (default), or `"none"` when a page needs to control where that field-specific operator UI appears. Generated utility columns never participate in filtering. This keeps the filter value shape consistent with the UI that produced it.

The built-in search is intentionally independent from field-specific advanced filters. It may represent TanStack's client-side global filter or a server query spanning several domain fields, so DataTable does not mirror a column filter into search (or vice versa). For example, a Customers page can search name + legal name + website globally while keeping `name startsWith …` as a panel-only advanced filter. The search can use a domain label such as `searchPlaceholder="Search customers…"` while retaining the standard DataTable interaction. Responsive container rules progressively remove quick filters from the row as width shrinks, but those filters remain available in the sheet. Adding a tenth filter therefore changes the sheet contents rather than adding another toolbar row or horizontal scrollbar.

`renderCustomToolbar` is reserved for owner actions/list commands. Contributed `toolbar.actions` share that action region. Each filter appears exactly once in the sheet: its row shows the current value (`All` when inactive), active values use the filtered state, and **Clear all** sits beside the sheet title when any column filter is active. Quick filters still show their selected value directly. Advanced column-filter affordances remain faintly visible in filterable headers (like reorder handles) so they are discoverable without hover; hover/focus increases emphasis, while an active filter uses a compact primary-tinted control plus the persistent filtered-header marker. A column configured as a faceted filter uses that facet UI instead of also exposing the incompatible operator-based header filter. The generic `Toolbar` component is not used to implement this filter UX.

Column `size` is an initial/preferred width, not a hard content minimum. When the visible columns need more room than the DataTable viewport, only the table viewport scrolls horizontally; the search/filter controls and pagination stay fixed outside that scroll region. In `fill` layout, spare viewport width is initially distributed across ordinary columns. Before each manual resize the currently rendered tracks are materialized into concrete pixel sizes, so the drag starts from exactly what the user sees. While the table still fits the viewport, the nearest eligible ordinary sibling absorbs the inverse width change (prefer the right side, then the left side when the target is the final ordinary column or is followed only by utility columns). If a drag exhausts that compensation and creates horizontal overflow, later drags preserve the existing overflow instead of shrinking previously resized columns back toward their original widths. A later shrink that creates spare viewport space is filled again. Selection remains fixed; the row-actions utility column stays out of automatic fill/compensation but is manually resizable, and an ordinary final column is always resizable. Only an explicit `minSize`/`maxSize` constrains a resizable column.

`gridLines` controls internal separators without changing the outer viewport border. The default is `"both"`, giving data-heavy tables a clear row/column grid. Use `"horizontal"`, `"vertical"`, or `"none"` when a product surface needs a lighter treatment. DataTable hard-resets native/global table, row, section, `th`, and `td` borders before applying these separators, then draws separators on one cell edge only, so markdown/prose or host table styling cannot accidentally create doubled grid lines.

Sticky selection and row-action utility columns use **logical inline start/end** rather than physical left/right offsets. This keeps the same column attachment on RTL pages; check application content with `dir="rtl"` in its real layout. Runtime column widths and drag offsets remain measured in pixels as a geometry requirement, not as reusable design tokens.

When `virtualized` is enabled, DataTable remeasures row geometry after a `density` or table/grid presentation change. The 32/36/55px virtual estimates are measured implementation hints rather than CSS row-height defaults: dynamic content may require actual row measurement. The viewport height continues to use the existing governed component tokens. The default `density` remains component-owned.

Density is component-owned rather than inherited from host table CSS. `compact`, `default`, and `relaxed` adjust body cells, headers, and the persistent filter row together, so the setting remains visible inside documentation/prose containers. Row backgrounds, hover, and selection are also component-owned so host markdown/prose zebra-striping cannot repaint the table.

Column visibility labels are user-facing labels, not data-model IDs. DataTable uses `columnDef.meta.label` when provided, otherwise a static string `header`, and only falls back to the column ID when neither is available. This lets `{ accessorKey: "name", header: "Customer" }` display **Customer** in View options without duplicating metadata; use `meta: { label: "Customer" }` when the header is rendered by a function/component.
When `enableColumnReordering` is enabled, **View options** is a column-management popover rather than an action menu: users can toggle visibility and drag (or keyboard-drag) the same user-facing column rows to reorder them. Fixed utility columns remain outside that reorder list. The footer delegates to the public Pagination component in compact mode; the page-size selector, page status and first/last controls use the shared implementation.

### Filtering contract details

A persistent filter row presents the human-editable `value` of an advanced filter rather than rendering its object representation. Editing that row preserves the active operator. Do not use the persistent text row and a faceted multi-select for the same column simultaneously; choose the filter experience that matches the value shape. Advanced filter menus retain an in-progress draft until Apply or cancellation and reset their draft from the applied filter when reopened. Empty or whitespace-only filter input clears that operator filter. Numeric comparison operators require finite numeric operands; blank data is not treated as zero. Filter-row inputs and operator controls have explicit accessible names.

### Declarative row commands

```tsx
<DataTable<RecordRow>
  extension="records.table"
  data={records}
  columns={columns}
  getRowId={(record) => record.id}
  rowActionsMode="menu"
  rowActions={[
    { key: "open", onSelect: (record) => openRecord(record.id) },
    { key: "edit", hidden: !canEdit, onSelect: (record) => editRecord(record) },
    { key: "enable", hidden: (record) => record.enabled, disabled: !canManage,
      onSelect: (record) => enableRecord(record.id) },
    { key: "disable", hidden: (record) => !record.enabled, disabled: !canManage,
      onSelect: (record) => setDisableConfirmation(record) },
  ]}
/>
```

`open`, `view`, `edit`, `enable`, `disable`, and `delete` have UI-kit translated
labels and default icons. Custom keys require a `label`; labels and accessibility
labels can be row functions. Override `icon`, `variant` or `color` when necessary.
Visibility, disabled and loading values accept booleans or row predicates.
Confirmation, authorization and business behavior remain the owner's decision;
`delete` does not implicitly issue a request or skip a confirmation.

Return the promise from `onSelect(row, tableActions)`, rather than discarding it
with `void`. A table-level per-row lock prevents concurrent owner commands on
that record while the handler runs, surviving cell/menu unmounts. Other rows
remain usable. Supply a stable `getRowId` so refreshes/reordering cannot transfer
a pending lock to a different record. Errors produce safe table feedback and
optionally invoke `onRowActionError(error, descriptor, row)`. The callback may be
async; a failed notification does not create an unhandled rejection.

Keys and optional `extension` overrides must be static. Default action identities
are `<table-key>.row.<action-key>`, independent of locale and row state. During a
migration set `extension` to the previous Button's explicit public key. Existing
`instanceKey` and `extensionContext` can be preserved with row callbacks. The
compiler emits normal action surfaces and operation metadata, so extension
hooks continue through Button's standard `click` operation path.

Keep descriptor arrays inline or in a statically inspectable local const bound
to **one** table. Do not wrap them in factories/useMemo, conditionally change
keys, or share one descriptor object across different table namespaces: these
patterns receive compiler diagnostics. Share business handlers instead. A
fully qualified legacy override can still be discovered when an enclosing
component has a pre-existing unresolved-scope diagnostic; default identities
require a resolved table namespace.

Declarative commands appear before legacy owner JSX, followed by contributed
`row.actions`, using the existing region-composition behavior. Inline and menu
modes use the same semantic Buttons. All-hidden descriptors alone do not allocate
an empty utility column. `renderRowActions` remains backwards compatible for
custom components, rich actions and existing extracted action renderers.

### Table and grid presentations

When the same collection needs both tabular and card/grid presentation, keep both inside one `DataTable` instance. Supply `renderGridView` and DataTable adds its standard table/grid switch to the right side of the toolbar. The alternate renderer receives the current row model, while search, faceted filters, sorting, selection state, loading/error/empty handling, and pagination remain owned by DataTable. Use controlled `viewMode` / `onViewModeChange` when the application needs to persist the chosen presentation.

Do not branch around DataTable at the page level to render a separate grid. Doing so creates a second collection surface and typically loses the table-owned filter/search/pagination state. `renderGridView` is the presentation escape hatch; data fetching remains outside DataTable. Column **View options** are shown only in table mode because column visibility/reordering has no meaning for a card grid. Dragging a reorderable column never moves an anchored utility or fixed-width column, even if the pointer passes over one. Clearing global search restores focus to the search field rather than losing focus when its clear button disappears.

### Empty, loading, and error states

Use `loadingState`, `emptyState`, `filteredEmptyState`, and `errorState` for product-specific presentation. When omitted, DataTable supplies accessible defaults. `error` takes precedence over loading and rows; filtered-empty content is used only when active filters/search produce no visible rows. For remote filtering/paging, keep the previous page in `data` while the next request is pending and set `loading=true`: DataTable keeps those rows and the complete toolbar/header geometry visible, marks the collection busy, and only shows loading placeholders when there is no current data. This avoids full-table flashes during ordinary refetches.

### Accessibility model

DataTable is a semantic HTML table rather than a partial ARIA grid. Interactive sorting, filters, selection checkboxes, row actions, and pagination remain individually keyboard reachable and named. Spreadsheet-style cell navigation is intentionally not implied.

### Examples

{{ src: "data-display/DataTable/demo/basic" title: "Basic Data Table" description: "Render a static dataset with the standard table styling." }}
{{ src: "data-display/DataTable/demo/density" title: "Visual Density" description: "Table row density." }}
{{ src: "data-display/DataTable/demo/grid-lines" title: "Grid Lines" description: "Internal row and column separator styles." }}
{{ src: "data-display/DataTable/demo/sorting" title: "Sorting" description: "Column sorting. Enable sorting by clicking on column headers." }}
{{ src: "data-display/DataTable/demo/filtering" title: "Filtering" description: "Filtering patterns that remain usable as the number of filters grows." }}
{{ src: "data-display/DataTable/demo/searchable-facet" title: "Searchable facet" description: "Controlled facet search for large or remotely loaded option sets without preloading the complete catalogue." }}
{{ src: "data-display/DataTable/demo/grid-view" title: "Table and grid presentation" description: "One DataTable keeps search, facets, pagination, and collection state while switching presentation." }}
{{ src: "data-display/DataTable/demo/pagination" title: "Pagination" description: "Client-side pagination. Built-in pagination support for navigating through large datasets." }}
{{ src: "data-display/DataTable/demo/virtualized" title: "Virtualized" description: "Row virtualization for performance. Use virtualization to smoothly render thousands of rows." }}
{{ src: "data-display/DataTable/demo/server-side" title: "Remote-style sorting, filtering, paging and retry" description: "A cancellable local query sorts actual records, applies filters, returns the selected page size, and reports the total. Simulate failure and refresh." }}
{{ src: "data-display/DataTable/demo/visualizations" title: "Visualizations" description: "Custom cell visualizations. Example of rendering progress bars, badges, and other components within table cells." }}
{{ src: "data-display/DataTable/demo/semantic-table" title: "Semantic table" description: "Uses the normal extension-aware table component with refresh ownership." }}
{{ src: "data-display/DataTable/demo/extension-contributions" title: "Live contributed columns, row actions and cancellation" description: "Shows a contributed risk column and row action, plus semantic selection cancellation through the table operation runtime." }}
{{ src: "data-display/DataTable/demo/controlled-state" title: "Controlled sorting, filtering, and pagination" description: "Control sorting, column filters, and pagination without replacing unrelated table state." }}
{{ src: "data-display/DataTable/demo/selection" title: "Controlled selection" description: "Shows controlled row selection without taking over sorting/filtering state." }}
{{ src: "data-display/DataTable/demo/row-actions" title: "Inline and menu row actions" description: "Show the same row actions inline or in a keyboard-accessible menu." }}
{{ src: "data-display/DataTable/demo/declarative-row-actions" title: "Declarative commands and async row actions" description: "Preset actions with row-specific disabled state, a simulated pending operation, and visible feedback." }}
{{ src: "data-display/DataTable/demo/empty-loading" title: "Empty and loading" description: "Makes empty and loading behavior visible rather than only documenting the happy path." }}
{{ src: "data-display/DataTable/demo/narrow-container" title: "Narrow container" description: "The table keeps semantic table markup and scrolls within constrained plugin layouts." }}

### API reference

<!-- AUTO_PROPS -->

### State and selection guarantees

Refreshing row objects or callback identities preserves user column order. New column IDs are appended and removed IDs are discarded. For controlled column order, the owner remains responsible for reconciliation. Supply stable `getRowId` values when refreshing or paging data.

Individual and Select all controls run `row.select` per eligible row. A cancelled row is unchanged. Bulk selection is sequential and not atomic: completed rows remain selected if a later owner operation fails; the error is shown and retry skips rows already at the requested state. Pending selection disables selection controls. Owner callbacks finish before the UI commits a row's new state.

The server-style recipe owns sorting, filtering, pagination and data retrieval. DataTable does not fetch or persist records.
