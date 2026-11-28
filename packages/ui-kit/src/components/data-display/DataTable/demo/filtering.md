Use `facetedFilters` for application filters instead of placing filter controls in `renderCustomToolbar`. Mark only the most frequently used facets as `quick`; DataTable promotes at most three and automatically keeps the complete set in the dedicated right-hand **Filters** sheet. Filters appear once in that sheet with their current value, and **Clear all** is available beside the title when needed.

The primary control row never scrolls horizontally or grows vertically because filters were added. At narrower widths quick filters progressively disappear from the row but remain available in the sheet.

Advanced column filters use the same panel for active-filter visibility. Filtered headers are also visually marked, so the user can see both _that_ filtering is active and _which column_ owns it.

The example also gives columns realistic minimum widths. On a narrow preview the table viewport scrolls horizontally instead of abbreviating every header into a few characters; the toolbar and pagination remain stationary.

The persistent filter row represents scalar inputs; when an advanced operator filter object is active, the row displays only its `value` and preserves the operator while editing. Avoid combining a spreadsheet-style filter row and a faceted multi-select on the same column: they are separate input models. Operator filter drafts are refreshed when the popover opens; cancelling preserves the applied filter, and leading/trailing whitespace-only input clears it. Numeric comparisons ignore missing or non-finite values instead of coercing them into zero.
