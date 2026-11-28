Use controlled `checked` and `onCheckedChange` for a select-all group.
The parent checkbox is `"indeterminate"` while only some child items are
selected. Click a child, then click Select all to observe the `false` / `true` /
`"indeterminate"` transitions. Radix exposes `aria-checked="mixed"` for the
indeterminate state; this is a local in-memory selection example, not a saved
filter. The default checkbox uses its check icon for checked and mixed states;
use the `indicator` prop for a distinct mixed-state glyph when needed.
