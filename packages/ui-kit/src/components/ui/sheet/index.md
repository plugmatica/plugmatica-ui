---
title: Sheet
category: Overlays
description: Flexible sliding panel.
sidebar_position: 1
---

Sheet is a sliding panel that appears from the edge of the screen, typically used for complex interactions or additional details.

### When to use

- For persistent entity create/edit flows and other substantial authoring work that should keep the originating page spatially visible.
- For large forms or settings panels. Use `size="lg"` as the normal Plugmatica authoring width and compose `SheetHeader`, `SheetBody`, and `SheetFooter` so long forms scroll without moving their actions.
- To show detailed information about an item without losing context.
- For non-modal tooling panels that need to keep the underlying application visible (`showOverlay={false}` with a non-modal `Sheet`).

### Product interaction rule

Use a right-hand `Sheet` consistently for create/edit flows. Do not switch between centered dialogs, ad-hoc drawers and full pages merely because one entity has more fields than another. The stable mental model is: **page = collection/workspace, right-hand Sheet = authoring, Dialog = confirmation or compact one-shot decision**. Reserve centered `Dialog` surfaces for actions such as delete/discard/rotate confirmation or similarly short blocking decisions.

### Examples

{{ src: "ui/sheet/demo/basic" title: "Authoring Sheet" description: "Validated local create workflow with fixed header/footer, scrollable body, cancel, and visible draft confirmation." }}
{{ src: "ui/sheet/demo/sides" title: "Sheet Sides" description: "Sheets from different sides. Demonstrates sheets sliding in from left, top, and bottom." }}
{{ src: "ui/sheet/demo/footer" title: "Non-modal inspector" description: "A separate tooling workflow: edit an inspector while the underlying page remains interactive and apply changes to a local preview." }}

### API reference

<!-- AUTO_PROPS -->

### Advanced composition

`SheetContent` supports `size="sm" | "md" | "lg" | "xl"`, `showOverlay={false}` when the backdrop is hidden, and `portalClassName` for styling the portal wrapper. Hiding the overlay does **not** disable modal focus trapping: pass `modal={false}` on `<Sheet>` as well for a genuinely non-modal inspector. `closeButton` adds the UI-kit-owned close affordance. A leading, direct `SheetHeader` shares its row and reserves its size; when omitted (or nested inside a form), the sheet reserves space above its content instead. `SheetBody` is the scrollable flex region for long content while `SheetHeader` and `SheetFooter` stay visible. Footer actions wrap to the available panel width, and long labels can occupy multiple lines without clipping. Header margins and spacing are owned by Sheet rather than browser heading defaults.

### Accessibility

Radix Dialog supplies focus placement/trapping and restoration for **modal** sheets, keyboard Escape handling, and title/description relations. Always include `SheetTitle` and normally `SheetDescription`. A non-modal sheet (`modal={false}`) intentionally does not trap focus; test it with keyboard and pointer access to the host page. Use the supplied `closeButton` or a visible `SheetClose`, and provide an accessible name when overriding `closeButtonLabel`.

For create/edit forms, use a typed `useForm` instance with the public `Form`, registered `Form.Input` fields and a submit Button. Consume the validated values passed to `onSubmit`, then close the sheet and report the result outside the dismissed panel. Form owns field validation and accessible errors. The authoring example explicitly simulates a **local draft**, not a backend save. Use `Form fill` when the form wraps `SheetBody` and `SheetFooter`, keeping the footer visible with long content. RTL header alignment is logical (`start`); long titles/descriptions wrap instead of escaping narrow panels. Test both modal and non-modal variants at your actual application level, including nested selects, outside-click policy, focus return, and viewport zoom; source fixtures alone are insufficient.
