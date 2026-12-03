Change the requested width with the Slider. The preview is clamped by its containing documentation panel; the **actual** measured width is displayed so the example does not claim a breakpoint it cannot reach.

The auto-fit grid changes equal-width columns using `minItemWidth`. The fluid grid instead uses container-width breakpoints (`sm` below 640px, `md` from 640px, `lg` from 960px) and item spans, with independent natural heights. The Renewal Alerts card spans two columns when the current container has at least two.

Because the layout measures its own container, a sidebar or inspector can change columns without resizing the browser window. Ordinary source CSS and native HTML cannot verify this JavaScript behavior; run the mounted Grid demos in the host before accepting a release.

The Slider sets the public `width` prop on a Stack that bounds the Grid. Stack caps the requested width at the available parent width. No native resize wrapper or style override is required.
