import * as React from "react";
import { composeContent } from "../../../foundations/lib/content";

import {
  ExtensionOwnerProvider,
  resolveExtensionKey,
  useExtensionNamespace,
  useSemanticExtension,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";

export type ActionInvocationPayload = {
  source: "pointer" | "keyboard" | "programmatic";
  button: number | null;
  modifiers: { alt: boolean; ctrl: boolean; meta: boolean; shift: boolean };
  data?: unknown;
};

export type ButtonActionProps<TValue = unknown> = SemanticExtensionProps & {
  extensionOrder?: number;
  action?: (payload: ActionInvocationPayload) => TValue | Promise<TValue>;
  actionData?: unknown | (() => unknown);
  onActionResult?: (result: TValue | undefined) => void;
  onActionError?: (error: Error) => void;
};

type ButtonLikeProps = {
  asChild?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLElement>;
};

type SemanticButtonMarker = { __plugmaticaSemanticSurface?: "action" };

/** @internal Standard action lifecycle adapter used by the public Button. */
export function createSemanticButton<
  TProps extends ButtonLikeProps,
  TElement extends HTMLElement = HTMLButtonElement,
>(
  Primitive: React.ForwardRefExoticComponent<
    React.PropsWithoutRef<TProps> & React.RefAttributes<TElement>
  >,
) {
  if (
    (Primitive as SemanticButtonMarker).__plugmaticaSemanticSurface === "action"
  ) {
    return Primitive as unknown as React.ForwardRefExoticComponent<
      React.PropsWithoutRef<TProps & ButtonActionProps> &
        React.RefAttributes<TElement>
    >;
  }

  const SemanticButton = React.forwardRef<TElement, TProps & ButtonActionProps>(
    function SemanticButton(forwardedProps, ref) {
      const resolvedProps = forwardedProps as TProps &
        ButtonLikeProps &
        ButtonActionProps &
        CompiledExtensionCarrier;
      const {
        __pmExtension: _compiledExtension,
        extension: _extension,
        instanceKey: _instanceKey,
        extensionContext: _extensionContext,
        extensionOrder: _extensionOrder,
        action,
        actionData,
        onActionResult,
        onActionError,
        onClick,
        children,
        disabled,
        type = "button",
        ...primitiveProps
      } = resolvedProps;

      const namespace = useExtensionNamespace();
      const runtime = resolveSemanticComponentRuntime(resolvedProps, "action");
      const actionKey = resolveExtensionKey(namespace, runtime.extensionKey);
      const scope = useSemanticExtension({
        surface: "action",
        extensionKey: actionKey,
        instanceKey: runtime.instanceKey,
        extensionContext: runtime.extensionContext,
        component: "Button",
      });
      const [executing, setExecuting] = React.useState(false);
      const executingRef = React.useRef(false);

      const handleClick = React.useCallback<
        React.MouseEventHandler<HTMLElement>
      >(
        (event) => {
          if (disabled || executingRef.current) {
            event.preventDefault();
            return;
          }
          if (!scope.enabled && !action) {
            onClick?.(event);
            return;
          }

          event.preventDefault();
          const form = (event.currentTarget as HTMLButtonElement).form;
          const payload: ActionInvocationPayload = {
            source: event.detail === 0 ? "keyboard" : "pointer",
            button: typeof event.button === "number" ? event.button : null,
            modifiers: {
              alt: event.altKey,
              ctrl: event.ctrlKey,
              meta: event.metaKey,
              shift: event.shiftKey,
            },
            data: typeof actionData === "function" ? actionData() : actionData,
          };

          executingRef.current = true;
          setExecuting(true);
          void scope
            .runOperation<ActionInvocationPayload, unknown>(
              "click",
              payload,
              async (resolvedPayload) => {
                const duplicateHandler =
                  action && onClick && action === (onClick as unknown);

                if (!duplicateHandler) onClick?.(event);

                return action?.(resolvedPayload);
              },
            )
            .then((outcome) => {
              if (outcome.status === "cancelled") return;

              onActionResult?.(outcome.result);

              if (!form) return;

              if (type === "submit") form.requestSubmit();
              else if (type === "reset") form.reset();
            })
            .catch((value: unknown) => {
              onActionError?.(
                value instanceof Error ? value : new Error(String(value)),
              );
            })
            .finally(() => {
              executingRef.current = false;
              setExecuting(false);
            });
        },
        [
          action,
          actionData,
          disabled,
          onActionError,
          onActionResult,
          onClick,
          scope,
          type,
        ],
      );

      const renderPayload = React.useMemo(
        () => ({
          data: typeof actionData === "function" ? undefined : actionData,
          executing,
        }),
        [actionData, executing],
      );

      const before = scope.render("content.before", renderPayload);
      const after = scope.render("content.after", renderPayload);
      // asChild owns one DOM element. Contributions belong inside that element.
      const content =
        resolvedProps.asChild &&
        React.isValidElement<{ children?: React.ReactNode }>(children)
          ? React.cloneElement(
              children,
              undefined,
              composeContent(before, children.props.children, after),
            )
          : composeContent(before, children, after);

      return (
        <ExtensionOwnerProvider owner={scope.owner}>
          <Primitive
            {...(primitiveProps as React.PropsWithoutRef<TProps>)}
            {...scope.dataAttributes}
            ref={ref}
            type={type}
            disabled={Boolean(disabled || executing)}
            aria-busy={executing || undefined}
            onClick={handleClick}
          >
            {content}
          </Primitive>
        </ExtensionOwnerProvider>
      );
    },
  );

  SemanticButton.displayName = `Semantic(${Primitive.displayName ?? "Button"})`;
  Object.defineProperty(SemanticButton, "__plugmaticaSemanticSurface", {
    value: "action",
  });
  return SemanticButton;
}
