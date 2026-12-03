# Design-system source verification

Run `pnpm verify:design` from the UI workspace after installing the frozen
lockfile. PostCSS and TypeScript are ordinary root development dependencies.

- `style-audit.mjs check` detects new raw styling decisions using the committed
  baseline, covering package CSS and TS/TSX (including authored demos).
- `token-contract.mjs check` verifies token dependencies, light/dark definitions
  and both published UI Kit CSS entrypoint import graphs.
- `contrast-audit.mjs` verifies the source HSL contrast contract for both themes.

`style-baseline.json` contains the existing owner-local allowances for legacy
literal instances; those counts are ceilings, not an assertion that each value
is desirable. The registry files contain exact technical exceptions and
implemented foundation token defaults that already satisfied the original
review predicates. Pending or incomplete historical decisions do not grant
exceptions. These records do not imply new human or rendered-accessibility
approval. Any additions require review with a specific technical rationale.
The standalone consumer fixture's `src/style.css` is explicitly outside the
library styling policy: it is an external application layout, not distributed
library styling. Other demo and package styles remain in scope.

CSS function-parenthesis whitespace is normalized for audit comparisons,
including the frozen baseline and reviewed token/exception values. Formatting
alone must not create a new design decision. An exception with a source line
still requires that exact location; review and update shifted references after
formatting, without changing approved values or reasons.

Do not replace a baseline or expand an exception merely to obtain a green check.
Source audits complement native tests and manual visual/accessibility review;
they do not compile CSS or assert a mounted browser result.
