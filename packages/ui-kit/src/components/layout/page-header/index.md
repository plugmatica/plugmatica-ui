---
title: Page Header
category: Layout
description: A semantic page heading with an extensible ordered action area.
sidebar_position: 1
---

`PageHeader` renders the primary page title, optional supporting description, and an ordered action area. It is a semantic Plugmatica surface and is intended to be used near the top of a `Page`.

### When to use

- For the primary heading of an application page.
- When a page needs contextual actions such as create, export, refresh, or other semantic commands.
- When extensions should be able to contribute adjacent page-level actions.
- When extensions may augment content immediately around the page title.

### API Highlights

- **Title**: `title` renders the primary page heading.
- **Description**: `description` adds supporting context below the heading. Explicit numeric `0` is rendered; `null` and omitted content do not create a paragraph.
- **Actions**: `actions` is a structured `ActionDefinition[]` model and participates in the ordered action collection. `onAction` owns execution.
- **Responsive layout**: the copy and action areas respond to the PageHeader's own inline size; compact containers give actions a full row and very narrow containers stack long actions without requiring plugin-specific media queries. The copy minimum width and flex basis use `--pm-page-header-copy-min-width` and `--pm-page-header-copy-flex-basis` (20rem and 24rem by default), which can be overridden in a local scope. Existing 40rem/24rem container breakpoints remain fixed native query thresholds.

### Extensibility

`PageHeader` is extensible by construction.

When it is an unambiguous structural child of a compiled `Page`, the compiler can derive its public identity automatically. Use an explicit `extension` only for an intentional stable override.

Its standard topology includes:

- `title.before` — contributed content immediately before the title.
- `title.after` — contributed content immediately after the title/description copy.
- `actions` — the ordered collection containing owner actions and contributed page-header actions.

Empty regions do not reserve layout space. When a region has no owner content or contribution it remains part of the public contract but is not emitted as placeholder DOM; Plugin Devtools derives virtual inspection geometry so `title.before`, `title.after`, and an empty `actions` region can still be selected and highlighted.

Owner actions are anchors in the canonical ordered collection using their stable `ActionDefinition.key`. Extension contributions can use deterministic `before`/`after` placement around those anchors.

Ordinary page actions should use the structured `actions` prop. Owner `onAction` callbacks are required to execute meaningful work; a label alone does not perform an action. The UI-kit renders each definition through the canonical semantic `Button`, so the action remains extension-aware without requiring plugin authors to compose a second semantic component manually. `actionContent` is reserved for complex controls, such as a menu trigger, that the current action model does not understand.

For repeated runtime instances, use `instanceKey` and `extensionContext`; do not encode runtime IDs into the public extension key.

### Examples

{{ src: "layout/page-header/demo/basic" title: "Basic Page Header" description: "A page header with a primary title and supporting description." }}
{{ src: "layout/page-header/demo/actions" title: "Page Header Actions" description: "Add and reset local sample records with structured owner actions; filter through an actionContent control." }}
{{ src: "layout/page-header/demo/narrow" title: "Narrow Page Header" description: "Resize a local preview to see the action row wrap and its buttons stack at narrow container widths." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- `PageHeader` renders `title` as a native `<h1>` rather than emulating heading semantics with ARIA.
- Keep one clear primary heading for each application page.
- Action labels should describe the action they perform; choose `onAction` for real execution and visible feedback.
- The header does not create a `main` landmark. Avoid a second `<h1>` on the same application page.
- `actionContent` should keep native form labels and keyboard semantics when used for complex owner controls.
- Ensure contributed actions preserve a predictable keyboard and reading order.
- Keep descriptions concise and useful; do not duplicate the title.

PageHeader fills the available inline size, even inside a start-aligned Stack. Long action labels wrap within the available action area, preserving each Button size and density. Use a public Stack with `width` to constrain a preview and Slider to change that width.

For compact header filters, prefer a Select with descriptive option labels (such as “All customers”) and an accessible trigger name. A separately labelled field is valid `actionContent`, but its larger box is centered as a whole, not its input alone.
