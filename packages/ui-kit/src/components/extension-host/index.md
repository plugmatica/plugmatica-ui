---
title: Extension Host Primitives
category: Advanced
sidebar_position: 2
description: Host-side layout, field labels, boundaries, loading, and extension composition using the UI-kit token system.
---

### When to use

**Host-maintainer only:** these primitives are exported from `@plugmatica/ui-kit/host`, not the ordinary public UI-kit root. Plugin authors should use the supported SDK and public UI components, not host bridge APIs.

Use these components inside a host-owned extension surface when injecting forms, actions or panels. They do not replace the extension contract/runtime or the host application’s data layer.

`ExtensionFieldHost` supports an optional `htmlFor` linking its visible text to an interactive child’s `id`. Without `htmlFor` it renders non-label text to avoid a dangling native label. Set `required` on the actual input/validation layer as well: the displayed asterisk alone does not enforce a rule. `ExtensionSlotContainer` keeps its owner `children` visible when the extension surface is disabled but does not render contributed content in that state. Numeric zero headings remain valid renderable content.

`ExtensionBoundary` catches errors in contributed child trees and can recover when `resetKey` changes. Supply `onError` for host logging and a local `fallback` for user-facing recovery; never depend on its default error message as a backend response. `CustomExtensionSurface` requires a runtime contract/point and owner-provided payload.

### Example

The preview below is a **local simulation**, not a running plugin or persistent backend. Its ordinary `Button` and `Input` imports come from `@plugmatica/ui-kit`; host primitives come from `@plugmatica/ui-kit/host`. Use the public Stack and Typography for local content, set required on the actual control, and let the host action strip wrap long action labels. The slot owns spacing between its heading and content.

{{ src: "extension-host/demo/field-host" title: "Accessible extension field and host actions" description: "Associate a label with its input, preview local values, and toggle an explicitly simulated loading state." }}

### Accessibility

Keep a semantic label association through `htmlFor` and a matching control ID, or provide the custom control’s accessible name yourself. Loading has `role="status"`; boundary failures have `role="alert"`. Keep the host DOM reading and keyboard order intact across responsive wrapping and RTL.

### API reference

The **host-only subpath exports** include `ExtensionFieldHost`, `ExtensionSlotContainer`, `ExtensionSlot`, `ExtensionPanelHost`, `ExtensionActionStrip`, `ExtensionTabsHost`, `ExtensionSettingsSectionHost`, `ExtensionBoundary`, `ExtensionLoadingState`, `ExtensionErrorState`, and `CustomExtensionSurface`.
