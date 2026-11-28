import { resolveQualifiedExtensionPublicKey } from "@plugmatica/semantic-contracts";
import * as React from "react";
import { sharedContext } from "../foundations/lib/sharedContext";

export type ExtensionOwner = Readonly<{
  surface: string;
  surfaceKey: string;
  component: string;
}>;

const ExtensionNamespaceContext = sharedContext<string | null>(
  "namespace",
  null,
);
const ExtensionOwnerContext = sharedContext<ExtensionOwner | null>(
  "owner",
  null,
);

export function ExtensionNamespaceProvider({
  value,
  children,
}: {
  value: string | null;
  children: React.ReactNode;
}) {
  const parent = React.useContext(ExtensionNamespaceContext);
  return (
    <ExtensionNamespaceContext.Provider value={value ?? parent}>
      {children}
    </ExtensionNamespaceContext.Provider>
  );
}

export function ExtensionOwnerProvider({
  owner,
  children,
}: {
  owner: ExtensionOwner | null;
  children: React.ReactNode;
}) {
  const parentOwner = React.useContext(ExtensionOwnerContext);
  const resolvedOwner = owner ?? parentOwner;
  return (
    <ExtensionOwnerContext.Provider value={resolvedOwner}>
      <ExtensionNamespaceProvider value={resolvedOwner?.surfaceKey ?? null}>
        {children}
      </ExtensionNamespaceProvider>
    </ExtensionOwnerContext.Provider>
  );
}

export function createExtensionOwner(
  surface: string,
  surfaceKey: string | null,
  component: string,
): ExtensionOwner | null {
  return surfaceKey ? Object.freeze({ surface, surfaceKey, component }) : null;
}

export function useExtensionOwner(): ExtensionOwner | null {
  return React.useContext(ExtensionOwnerContext);
}

export function useExtensionNamespace(): string | null {
  const owner = useExtensionOwner();
  const namespace = React.useContext(ExtensionNamespaceContext);
  return owner?.surfaceKey ?? namespace;
}

export function resolveExtensionKey(
  namespace: string | null,
  key: string | null | undefined,
): string | null {
  const normalized = key?.trim();
  if (!normalized) return null;
  return resolveQualifiedExtensionPublicKey(namespace, normalized);
}
