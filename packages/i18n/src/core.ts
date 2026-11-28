/**
 * React-free/build-tool-safe exports.
 *
 * Node-side tooling should import from `@plugmatica/i18n/core` so loading the
 * build scanner does not instantiate the React runtime module graph.
 */
export * from "./catalog";
export * from "./locale";
export * from "./reference";
export type * from "./types";
export {
  RESERVED_I18N_NAMESPACES,
  SHARED_I18N_NAMESPACES,
  SHARED_I18N_CATALOG_VERSIONS,
  SHARED_I18N_DEFAULT_LOCALE,
} from "./types";
