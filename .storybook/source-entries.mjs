// Only the private workshop aliases public entry points to live owner source.
// No changes to the published exports or registry consumer resolution.
export const sourceEntries = Object.freeze({
  "@plugmatica/semantic-contracts": "packages/semantic-contracts/src/index.ts",
  "@plugmatica/i18n": "packages/i18n/src/index.ts",
  "@plugmatica/i18n/core": "packages/i18n/src/core.ts",
  "@plugmatica/ui-kit": "packages/ui-kit/src/index.ts",
  "@plugmatica/ui-kit/host": "packages/ui-kit/src/host.ts",
  "@plugmatica/ui-kit/semantic": "packages/ui-kit/src/semantic.ts",
  "@plugmatica/data-viz": "packages/data-viz/src/index.ts",
  "@plugmatica/graph": "packages/graph/src/index.ts",
});
