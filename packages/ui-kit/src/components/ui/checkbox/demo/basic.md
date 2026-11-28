A checkbox without `label` is a standalone control. Give it an accessible
`aria-label`, keep the checked value in local state, and use `onCheckedChange`
(which receives `boolean | "indeterminate"`) to update it. The adjacent text
here is **not** a clickable label; this example intentionally demonstrates
primitive mode. The status updates when clicked or toggled with Space.
