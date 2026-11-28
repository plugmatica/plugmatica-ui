# Host extension field, local actions and loading

This **host-maintainer-only** example shows how `ExtensionFieldHost` uses an
actual `<label htmlFor>`/input-id association while `ExtensionSlotContainer`
retains host-owned children. Enter a reference and select **Preview locally**
to update the live status. Select **Show loading** to render a *simulated*
loading state; there is no network call or persistent extension operation.

**Import boundary:** `Button` and `Input` are ordinary public UI-kit exports.
`ExtensionFieldHost`, `ExtensionPanelHost`, `ExtensionSlotContainer`,
`ExtensionActionStrip`, and `ExtensionLoadingState` belong to the
`@plugmatica/ui-kit/host` entrypoint and are not a public plugin SDK contract.

**Accessibility:** The input ID matches the field host `htmlFor`, the preview
uses `role="status"`, and the buttons retain their keyboard activation. Screen-reader and 200% zoom behaviour require manual accessibility review; automated source checks do not establish visual or assistive-technology conformance.
