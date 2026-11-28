/**
 * Shared i18n contract used by the host and plugin SDK. Plugin-facing exports may have
 * no runtime-shell call site and still be part of the supported plugin surface.
 */

export * from "./catalog";
export * from "./client";
export * from "./fallback";
export * from "./formatter";
export * from "./locale";
export * from "./react";
export * from "./reference";
export * from "./registry";
export * from "./types";
