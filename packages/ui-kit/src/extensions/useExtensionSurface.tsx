import {
  standardExtensionSurfaces,
  type StandardExtensionPointDefinition,
  type StandardExtensionSurfaceName,
} from "@plugmatica/semantic-contracts";
import * as React from "react";

import {
  createExtensionOwner,
  resolveExtensionKey,
  useExtensionNamespace,
} from "./namespace";
import { useRegisterExtensionSurface, useUiExtensionRuntime } from "./runtime";
import type {
  UiExtensionRenderOptions,
  UiExtensionResolveRequest,
  UiResolvedContribution,
} from "./types";

export type ExtensionSurfaceScope = {
  enabled: boolean;
  surface: StandardExtensionSurfaceName;
  surfaceKey: string | null;
  instanceKey?: string;
  extensionContext?: unknown;
  component: string;
  descriptor: import("./types").UiExtensionSurfaceDescriptor | null;
  owner: import("./namespace").ExtensionOwner | null;
  dataAttributes: Record<string, string>;
  point(point: string): StandardExtensionPointDefinition | undefined;
  has(point: string): boolean;
  render<TPayload = unknown>(
    point: string,
    payload?: TPayload,
    options?: UiExtensionRenderOptions,
  ): React.ReactNode;
  resolve<TContribution = unknown, TPayload = unknown>(
    point: string,
    payload?: TPayload,
    signal?: AbortSignal,
  ): Promise<UiResolvedContribution<TContribution>[]>;
};

export function useExtensionSurface({
  surface,
  extensionKey,
  component,
  instanceKey,
  extensionContext,
  metadata,
  operations,
}: {
  surface: StandardExtensionSurfaceName;
  extensionKey?: string | null;
  component?: string;
  instanceKey?: string;
  extensionContext?: unknown;
  metadata?: Record<string, unknown>;
  operations?: readonly string[];
}): ExtensionSurfaceScope {
  const runtime = useUiExtensionRuntime();
  const namespace = useExtensionNamespace();
  const resolvedKey = resolveExtensionKey(namespace, extensionKey);
  const contract = standardExtensionSurfaces[surface];
  const componentName = component ?? contract.component;

  const descriptor = React.useMemo(
    () =>
      resolvedKey
        ? {
            surface: contract.surface,
            surfaceKey: resolvedKey,
            component: componentName,
            contract: contract.contract,
            points: contract.points,
            operations: operations ?? contract.operations,
            metadata,
          }
        : null,
    [componentName, contract, metadata, operations, resolvedKey],
  );
  useRegisterExtensionSurface(descriptor);

  return React.useMemo(() => {
    const dataAttributes: Record<string, string> = resolvedKey
      ? {
          "data-pm-extension-surface": contract.surface,
          "data-pm-extension-key": resolvedKey,
          "data-pm-extension-component": componentName,
          "data-pm-extension-contract": `${contract.contract.id}@${contract.contract.version}`,
          ...(instanceKey
            ? { "data-pm-extension-instance-key": instanceKey }
            : {}),
          ...(runtime.ownerPluginIdentifier
            ? {
                "data-pm-extension-target-plugin":
                  runtime.ownerPluginIdentifier,
              }
            : {}),
        }
      : {};
    const point = (pointKey: string) =>
      contract.points.find((candidate) => candidate.key === pointKey);
    const requirePoint = (pointKey: string) => {
      const definition = point(pointKey);
      if (!definition)
        throw new Error(
          `Standard surface '${surface}' does not expose point '${pointKey}'. Supported points: ${contract.points.map((item) => item.key).join(", ")}.`,
        );
      return definition;
    };
    return {
      enabled: Boolean(resolvedKey),
      surface,
      surfaceKey: resolvedKey,
      instanceKey,
      extensionContext,
      component: componentName,
      descriptor,
      owner: createExtensionOwner(surface, resolvedKey, componentName),
      dataAttributes,
      point,
      has: (pointKey: string) => Boolean(point(pointKey)),
      render: <TPayload,>(
        pointKey: string,
        payload?: TPayload,
        options: UiExtensionRenderOptions = {},
      ) => {
        if (!resolvedKey) return null;
        requirePoint(pointKey);
        return runtime.renderUi({
          ...options,
          surface: contract.surface,
          surfaceKey: resolvedKey,
          instanceKey,
          extensionContext,
          point: pointKey,
          surfaceDescriptor: descriptor ?? undefined,
          payload,
        });
      },
      resolve: <TContribution, TPayload>(
        pointKey: string,
        payload?: TPayload,
        signal?: AbortSignal,
      ) => {
        if (!resolvedKey) return Promise.resolve([]);
        requirePoint(pointKey);
        const request: UiExtensionResolveRequest<TPayload> = {
          surface: contract.surface,
          surfaceKey: resolvedKey,
          instanceKey,
          extensionContext,
          point: pointKey,
          surfaceDescriptor: descriptor ?? undefined,
          payload,
          signal,
        };
        return runtime.resolveUi<TContribution, TPayload>(request);
      },
    } satisfies ExtensionSurfaceScope;
  }, [
    componentName,
    contract,
    descriptor,
    extensionContext,
    instanceKey,
    resolvedKey,
    runtime,
    surface,
  ]);
}
