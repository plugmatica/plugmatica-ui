Use **Add item** and **Remove item**, then drag the width slider. The example reads `data-pm-grid-row-sizes` from the real rendered Grid and displays the actual row distribution; it does not reimplement balancing in the demo. The requested slider width may be clamped by a narrow documentation host. All state is local and reversible.

Balanced mode computes the minimum number of rows and shares items evenly. At a three-column capacity, four items become `2 + 2`, seven become `3 + 2 + 2`, ten become `3 + 3 + 2 + 2`, and thirteen become `3 + 3 + 3 + 2 + 2`. Items in a row share the row height.

`maxItemWidth` is a soft ceiling for uniform rows; on mixed compositions the algorithm prioritizes full-width rows. Before measurement, CSS auto-fit gives a useful server-rendered fallback.

The Slider sets the public `width` prop on a Stack that bounds the Grid. Stack caps the requested width at the available parent width. No native resize wrapper or style override is required.
