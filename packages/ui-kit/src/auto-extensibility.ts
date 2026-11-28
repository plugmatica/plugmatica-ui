/**
 * Advanced host/runtime extension APIs.
 *
 * Normal plugin authors import semantic components from @plugmatica/ui-kit.
 * Semantic lifecycle hooks/factories remain internal; hosts only receive the
 * runtime bridge, extension types, and explicit host primitives here.
 */
export * from "./components/extension-host/index";
export * from "./components/patterns/slot-frame/index";
export {
  UiExtensionRuntimeProvider,
  useUiExtensionEnvironmentKey,
  useUiExtensionRuntime,
} from "./extensions/runtime";
export * from "./extensions/types";
