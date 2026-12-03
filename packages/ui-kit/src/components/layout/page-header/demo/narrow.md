Move the labelled **Preview container width** slider or use the two PageHeader actions to change the width of the _sample wrapper_. The PageHeader uses native container queries, not page-level breakpoint props: at narrow widths the action row fills the available space, and at very narrow widths its buttons stack and become full width.

The inline width is runtime geometry for this demonstration only, not a recommended fixed width for production page headers. Actual actions use stable owner keys and operate only on the local width state.
