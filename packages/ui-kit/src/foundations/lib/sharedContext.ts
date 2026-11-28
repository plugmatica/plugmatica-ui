import * as React from "react";

/** The public and host entrypoints must agree across federated module instances. */
export function sharedContext<T>(
  name: string,
  defaultValue: T,
): React.Context<T> {
  const key = Symbol.for(`@plugmatica/ui-kit/context/v1/${name}`);
  const store = globalThis as unknown as Record<symbol, unknown>;
  if (!store[key]) store[key] = React.createContext(defaultValue);
  return store[key] as React.Context<T>;
}
