import * as React from "react";

export type UiNavigationOptions = {
  replace?: boolean;
};

export type UiNavigate = (
  to: string,
  options?: UiNavigationOptions,
) => void | Promise<void>;

const UI_NAVIGATION_CONTEXT_KEY = Symbol.for(
  "@plugmatica/ui-kit/UiNavigationContext",
);

type GlobalUiNavigationStore = Record<PropertyKey, unknown>;

const globalStore = globalThis as unknown as GlobalUiNavigationStore;

function getOrCreateUiNavigationContext(): React.Context<UiNavigate | null> {
  const existing = globalStore[UI_NAVIGATION_CONTEXT_KEY];

  if (existing) {
    return existing as React.Context<UiNavigate | null>;
  }

  const context = React.createContext<UiNavigate | null>(null);
  globalStore[UI_NAVIGATION_CONTEXT_KEY] = context;
  return context;
}

const UiNavigationContext = getOrCreateUiNavigationContext();

/**
 * Supplies host-owned client-side navigation to router-agnostic UI-kit
 * components. The UI kit deliberately has no dependency on TanStack Router.
 */
export function UiNavigationProvider({
  navigate,
  children,
}: {
  navigate: UiNavigate;
  children: React.ReactNode;
}) {
  return (
    <UiNavigationContext.Provider value={navigate}>
      {children}
    </UiNavigationContext.Provider>
  );
}

/**
 * Returns the host navigator when rendered inside the runtime shell. Standalone
 * UI-kit consumers receive null and retain normal browser navigation.
 */
export function useUiNavigation(): UiNavigate | null {
  return React.useContext(UiNavigationContext);
}

/**
 * Shared click semantics for links that may be upgraded to SPA navigation.
 * This is only the event gate: callers must ALSO check target/download and
 * `clientNavigationPath` before preventing native navigation. In particular,
 * bare `#` and same-document fragments belong to the browser, even with a
 * host navigator present. Keyboard-synthesised anchor clicks have button=0.
 */
export function isPlainPrimaryClick(event: {
  button: number;
  defaultPrevented: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return (
    event.button === 0 &&
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
