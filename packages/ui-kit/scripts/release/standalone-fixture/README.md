# Standalone package consumer

This private test application consumes the five public UI packages exactly as an
external React application would, without workspace aliases, Core SDK, Plugin SDK
or a host. Both modes run the same installed and behavioural checks:

- `pnpm acceptance:ui:packed` (after `pnpm build`): pack the five verified build
  outputs, install exact archives in an isolated application and check SHA-512
  integrity and the resolved lock graph. No UI package can silently fall back to
  a registry version. Other packages resolve from the public registry.
- `pnpm acceptance:ui:standalone` (after publication): install exact versions from
  the public registry; reject all local artifacts and links; verify signatures
  and available attestations. The release workflow compares published bytes to
  the candidate manifest as well.

The runner retains the installed dependency lock and test reports outside the
source tree. It validates physical shared dependency identities, installed
JS/declaration imports, CSS exports and the React-free i18n/core entry. It checks
all ten named native cases, TypeScript, a Vite production build and the actual
production dependency advisory and licence graph. No assertion is satisfied by a
skipped or empty suite.

The native cases exercise semantic identity, English fallback, local actions
and error propagation, React Hook Form submission/validation, locale changes,
DataTable filtering/sorting/selection, keyboard/focus menus, and CSS-aware SSR
including the full-chart placeholder. The fixture imports all current public
chart families and Graph for production compilation. Native tests do not
establish real canvas pixels, physical pointer behaviour, layout, screen-reader
behaviour or framework hydration. Host/compiler integration remains a separate
downstream responsibility.
