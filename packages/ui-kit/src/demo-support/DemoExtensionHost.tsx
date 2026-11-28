import * as React from "react";
import {
  UiExtensionRuntimeProvider,
  type UiExtensionRuntime,
  type UiExtensionSurfaceDescriptor,
  type UiResolvedContribution,
} from "@plugmatica/ui-kit/host";

export type DemoExtensionRuntime = Partial<UiExtensionRuntime>;
export type DemoContribution<T> = UiResolvedContribution<T>;
export function demoContribution<T>(
  key: string,
  contribution: T,
): DemoContribution<T> {
  return {
    id: key,
    extensionKey: key,
    sourcePluginIdentifier: "preview.contributor",
    order: 2000,
    contribution,
  };
}

/** Docs-only host fixture. Plugin code never imports this or authors compiler metadata. */
export function DemoExtensionHost({
  children,
  surface,
  runtime: overrides,
}: {
  children: React.ReactElement<{ extension?: string }>;
  surface: UiExtensionSurfaceDescriptor["surface"];
  runtime?: Partial<UiExtensionRuntime>;
}) {
  const runtime = React.useMemo<UiExtensionRuntime>(
    () => ({
      registerSurface: () => undefined,
      renderUi: () => null,
      resolveUi: async () => [],
      runOperation: async ({ payload, execute }) => ({
        status: "completed",
        execution: "owner",
        result: await execute(payload),
      }),
      emitEvent: async () => undefined,
      resolveProviders: async () => [],
      ...overrides,
    }),
    [overrides],
  );
  const compiled = React.cloneElement(children, {
    // Mirrors the build compiler's carrier so the isolated docs example is executable.
    // Integration gates must also run the real compiler and packed host bridge.
    __pmExtension: {
      key: children.props.extension ?? `preview.${surface}`,
      surface,
      contract: {
        id: `plugmatica.ui.${surface.replaceAll("_", "-")}`,
        version: "1.0.0",
      },
      scope: null,
    },
  } as Partial<{ extension?: string }>);
  return (
    <UiExtensionRuntimeProvider runtime={runtime}>
      {compiled}
    </UiExtensionRuntimeProvider>
  );
}
