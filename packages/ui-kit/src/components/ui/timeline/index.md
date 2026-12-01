---
title: Timeline
category: Data Display
description: Timeline displays a list of events in chronological order.
sidebar_position: 1
---

Timeline displays a list of events in chronological order. It is useful for audit logs, activity feeds, and process history.

### When to use

- To show a sequence of events or actions.
- To display audit logs or activity feeds.
- To represent steps in a process or workflow.

### Examples

{{ src: "ui/timeline/demo/basic" title: "Basic Vertical Timeline" description: "Standard vertical timeline for activity feeds. A simple vertical timeline showing a sequence of events." }}
{{ src: "ui/timeline/demo/horizontal" title: "Horizontal Timeline" description: "Horizontal timeline for process steps. A horizontal orientation suitable for linear processes or wizards." }}
{{ src: "ui/timeline/demo/interactive" title: "Interactive & Expandable" description: "Timeline with custom markers and expandable content. Use separate keyboard-reachable expand and details controls, with a local details result." }}
{{ src: "ui/timeline/demo/advanced-styles" title: "Advanced Styles & Layouts" description: "Advanced styling with alternating layout, status colors, and line styles." }}
{{ src: "ui/timeline/demo/grouped" title: "Grouped Events" description: "Timeline events grouped by custom headings." }}
{{ src: "ui/timeline/demo/virtualized" title: "Virtualized Timeline" description: "Scroll 1,000 local audit events, reverse their order and observe the virtualized viewport." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Timeline rows are presentation containers, not clickable pseudo-buttons. This avoids nested interactive semantics when an event contains actions.
- `event.onClick` is surfaced through an explicit focusable details button; use `actionLabel` to give that operation a task-specific accessible name.
- Expandable events use a separate button with `aria-expanded` and `aria-controls`; collapsed content is actually hidden from assistive technology.
- Keep event titles and timestamps meaningful when the visual marker alone would not identify an event.
- Pointer users can use the same explicit controls as keyboard users; no production timeline operation depends on clicking the whole row.

### Usage and behavior

```tsx
import { Timeline } from "@plugmatica/ui-kit";

<Timeline
  events={[
    { id: "created", title: "Created", timestamp: "2026-11-18" },
    {
      id: "ready",
      title: "Ready",
      status: "success",
      isExpandable: true,
      content: <p>Verified by the release pipeline.</p>,
    },
  ]}
  relativeTime={false}
/>;
```

- Events are displayed in the order supplied; `reverse` flips that order (it does not sort by timestamp). Provide stable, unique `id` values within each timeline.
- `groupBy="group"` groups events using their `group` field. A function may calculate a group key. The groups appear in first-seen order. Group headings follow the logical inline direction, wrap within the container, and align with event content in the standard vertical layout (or center over the marker in the alternating layout). `groupBy` is intentionally ignored when `virtualized` is true; choose grouping **or** virtualization for a given feed.
- `layout="alternate"` places content on alternating sides of the marker axis. Horizontal timelines alternate above and below a shared marker track even with unequal or expanded content. Grouped horizontal timelines share these tracks, with alternation restarting in each group. `lineStyle` controls the solid/dashed/dotted connector; status and marker size control item appearance.
- Set `isExpandable` and `content` for details that start open or closed; `defaultExpanded` is only the initial state. Provide `onClick` and a descriptive `actionLabel` for an explicit details action. Do not attach a click handler to a containing row.
- `virtualized` requires a bounded-height container and `estimateItemSize` in CSS pixels. Vertical rows are measured dynamically, so expanded items can grow beyond the estimate. Horizontal virtual columns are sized by `--pm-timeline-horizontal-item-min-width`; the bounded viewport supplies a stable axis and scrollable content tracks. Virtualized mode needs actual browser testing with keyboard focus and scroll anchoring.
- Date/ISO timestamps render using the current locale date format; unparseable strings (such as "5 mins ago") remain as supplied. Invalid `Date` objects render no timestamp rather than crashing. Relative dates update on render, not on an interval.
- The timeline uses logical inline spacing for LTR/RTL, wraps long titles and description text, and does not clip tall expanded details. Review long-content layout in the host application.

### Token customization

Status colors inherit semantic roles (`--pm-success`, `--pm-warning`, `--pm-destructive`, `--pm-info`). Relevant visual defaults are mapped through `--pm-timeline-dot-size`, `--pm-timeline-connector-color`, `--pm-timeline-item-padding-bottom`, and `--pm-timeline-horizontal-item-min-width` in `component-tokens.css`. For a local adjustment, override a component token on an enclosing element; avoid hardcoded per-event CSS values.
