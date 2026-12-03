import * as React from "react";

import {
  ExtensionOwnerProvider,
  ResolvedExtensionRegion,
  resolveExtensionRegionContent,
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import {
  composeContent,
  hasRenderableNode,
} from "../../../foundations/lib/content";
import { useUiI18n } from "../../../i18n";
import { FormSubmissionContext } from "../../form/FormSubmissionContext";
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";
import {
  ActionButton,
  assertUniqueStableKeys,
} from "../../ui/button/ActionButton";
import type {
  ActionDefinition,
  ActionHandler,
} from "../../ui/button/ActionDefinition";
import { CardPrimitive } from "../card/Card";

/**
 * One explicit, ordered settings-footer action. Only the known `save` and
 * `reset` keys receive translated labels and the section's operation policy.
 * Other keys require a label and dispatch to `onAction`.
 */
export type SettingsSectionActionDefinition = Omit<
  ActionDefinition,
  "label" | "order"
> & {
  label?: React.ReactNode;
};

/** Optional ordered third-party action contribution (not an owner callback). */
export type SettingsSectionActionContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  render(): React.ReactNode;
};

export type SettingsSectionProps = SemanticExtensionProps & {
  /** Primary title content displayed by the settings section. */
  title?: React.ReactNode;
  /** Supporting description displayed by the settings section. */
  description?: React.ReactNode;
  /**
   * One explicitly ordered action collection. Declare `save`/`reset` where
   * they belong; neither is inserted implicitly in this mode. The historical
   * ReactNode footer is still accepted for existing consumers, but deprecated.
   */
  actions?: readonly SettingsSectionActionDefinition[] | React.ReactNode;
  /** Execute owner-defined non-save/reset actions through `action.click`. */
  onAction?: ActionHandler;
  /**
   * Escape hatch for genuinely non-button footer controls. This follows
   * declared actions and cannot be interleaved with them.
   */
  actionContent?: React.ReactNode;
  /** Called when the settings section requests a save action. */
  onSave?: () => unknown | Promise<unknown>;
  /** Called when the settings section requests a reset action. */
  onReset?: () => unknown | Promise<unknown>;
  /** Validate the owner's fields before entering the save operation. */
  validate?: () => boolean | Promise<boolean>;
  /** Omit for always-enabled actions; false means the saved values are unchanged. */
  dirty?: boolean;
  /** Disables interaction with the settings section when true. */
  disabled?: boolean;
  /** Shows the settings section in a pending/busy state when true. */
  pending?: boolean;
  /** Called when an asynchronous component action fails. */
  onError?: (error: Error) => void;
  /** Additional CSS class names applied to the settings section root. */
  className?: string;
  /** Content rendered inside the settings section. */
  children?: React.ReactNode;
};

/** Distinguish declarative actions from legacy arrays of React elements. */
function isStructuredActions(
  actions: SettingsSectionProps["actions"],
  legacyEmptyArray: boolean,
): actions is readonly SettingsSectionActionDefinition[] {
  return (
    Array.isArray(actions) &&
    // Existing JSX action arrays can legitimately be empty while Save/Reset
    // callbacks still own the footer. Do not remove those buttons on rerender.
    ((actions.length === 0 && !legacyEmptyArray) ||
      actions.some(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          !React.isValidElement(item),
      ))
  );
}

/** Semantic settings container with standard save/reset extension operations. */
export function SettingsSection(forwardedProps: SettingsSectionProps) {
  const resolvedProps = forwardedProps as SettingsSectionProps &
    CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    resolvedProps,
    "settings_section",
  );
  const {
    __pmExtension: _compiledExtension,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    title,
    description,
    actions,
    onAction,
    actionContent,
    onSave,
    onReset,
    validate,
    dirty,
    disabled = false,
    pending = false,
    onError,
    className,
    children,
  } = resolvedProps;
  const { t } = useUiI18n();
  const submission = React.useContext(FormSubmissionContext);
  const [runningOperation, setRunningOperation] = React.useState<string | null>(
    null,
  );
  const runningRef = React.useRef(false);
  const [error, setError] = React.useState<Error | null>(null);
  const busy = runningOperation !== null || pending;
  const scope = useSemanticExtension({
    surface: "settings_section",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "SettingsSection",
  });

  const perform = async (
    key: string,
    execute: () => unknown | Promise<unknown>,
  ) => {
    if (disabled || pending || runningRef.current) return;
    runningRef.current = true;
    setRunningOperation(key);
    setError(null);
    try {
      return await execute();
    } catch (value) {
      const next = value instanceof Error ? value : new Error(String(value));
      setError(next);
      onError?.(next);
      return undefined;
    } finally {
      runningRef.current = false;
      setRunningOperation(null);
    }
  };
  const run = async (operation: "save" | "reset") => {
    if (dirty === false || (operation === "save" ? !onSave : !onReset)) return;
    return perform(operation, async () => {
      if (operation === "save" && validate && !(await validate())) return;
      await scope.runOperation(operation, {}, async () =>
        operation === "save" ? onSave?.() : onReset?.(),
      );
    });
  };
  const dispatch: ActionHandler = (action, payload) => {
    if (action.key === "save") return run("save");
    if (action.key === "reset") return run("reset");
    if (!onAction) return;
    return perform(action.key, () => onAction(action, payload));
  };

  // The Form's native Enter submission uses the same save operation whether
  // or not the footer explicitly declares a save action.
  React.useEffect(() => {
    if (!submission || !onSave) return;
    const submit = async () => {
      await run("save");
    };
    submission.submitHandler.current = submit;
    return () => {
      if (submission.submitHandler.current === submit)
        submission.submitHandler.current = null;
    };
  });
  const payload = React.useMemo(
    () => ({ title, description }),
    [description, title],
  );
  const itemsBeforeContent = resolveExtensionRegionContent(
    scope,
    "items.before",
    payload,
  );
  const itemsContent = resolveExtensionRegionContent(scope, "items", payload);
  const itemsAfterContent = resolveExtensionRegionContent(
    scope,
    "items.after",
    payload,
  );
  const bodyContent = composeContent(
    error ? <div role="alert">{error.message}</div> : null,
    hasRenderableNode(itemsBeforeContent) ? (
      <ResolvedExtensionRegion
        scope={scope}
        point="items.before"
        content={itemsBeforeContent}
      />
    ) : null,
    children,
    hasRenderableNode(itemsContent) ? (
      <ResolvedExtensionRegion
        scope={scope}
        point="items"
        content={itemsContent}
      />
    ) : null,
    hasRenderableNode(itemsAfterContent) ? (
      <ResolvedExtensionRegion
        scope={scope}
        point="items.after"
        content={itemsAfterContent}
      />
    ) : null,
  );

  const structured = isStructuredActions(
    actions,
    Boolean((onSave || onReset) && !onAction),
  );
  const declaredActions: readonly SettingsSectionActionDefinition[] = structured
    ? actions
    : [
        ...(onReset ? [{ key: "reset" }] : []),
        ...(onSave ? [{ key: "save" }] : []),
      ];
  assertUniqueStableKeys(
    declaredActions.map((action) => action.key),
    "SettingsSection",
  );
  const resolvedActions = declaredActions.map((action): ActionDefinition => {
    const standard = action.key === "save" || action.key === "reset";
    if ((action.label === undefined || action.label === null) && !standard) {
      throw new Error(
        `SettingsSection: action '${action.key}' requires a label.`,
      );
    }
    const operation = action.key === "save" || action.key === "reset";
    return {
      ...action,
      label:
        action.label ??
        (action.key === "save" ? t("actions.save") : t("actions.reset")),
      variant:
        action.variant ?? (action.key === "reset" ? "outlined" : undefined),
      color: action.color ?? (action.key === "save" ? "primary" : undefined),
      loading: action.loading || runningOperation === action.key,
      disabled:
        action.disabled ||
        disabled ||
        busy ||
        (operation &&
          (dirty === false || (action.key === "save" ? !onSave : !onReset))) ||
        (!operation && !onAction),
    };
  });

  // Existing JSX and renderUi-based contributions remain available in their
  // original position before implicit Reset/Save. The ordered API places its
  // complex-content escape hatch after the declared buttons.
  const oldActions: React.ReactNode = structured
    ? null
    : (actions as React.ReactNode);
  const legacyContribution = scope.render("actions", payload);
  const legacyFooter = composeContent(
    oldActions,
    legacyContribution,
    actionContent,
  );
  const legacyAnchor = "__pm_settings_section_legacy_slot__";
  if (declaredActions.some((action) => action.key === legacyAnchor)) {
    throw new Error(
      "SettingsSection: action key is reserved for internal footer content.",
    );
  }
  const ownerItems = [
    ...(!structured && hasRenderableNode(legacyFooter)
      ? [{ key: legacyAnchor, order: 1000, value: legacyFooter }]
      : []),
    ...resolvedActions.map((action, index) => ({
      key: action.key,
      order: (index + (structured ? 1 : 2)) * 1000,
      value: action.hidden
        ? null
        : ((
            <ActionButton
              key={action.key}
              definition={action}
              onAction={dispatch}
            />
          ) as React.ReactNode),
    })),
    ...(structured &&
    hasRenderableNode(composeContent(legacyContribution, actionContent))
      ? [
          {
            key: legacyAnchor,
            order: (resolvedActions.length + 1) * 1000,
            value: composeContent(legacyContribution, actionContent),
          },
        ]
      : []),
  ];
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<SettingsSectionActionContribution>,
    ) => ({
      key: entry.contribution?.key || entry.extensionKey,
      order: entry.contribution?.order ?? entry.order,
      placement: entry.contribution?.placement,
      // Existing renderUi-only contribution contracts can resolve a different
      // payload shape. They continue through scope.render, not a broken action.
      value:
        typeof entry.contribution?.render === "function"
          ? entry.contribution.render()
          : null,
    }),
    [],
  );
  // Do not change the legacy surface's contribution resolution contract. Only
  // explicit ordered mode opts in to resolved, placeable action descriptors.
  const collectionScope = React.useMemo(
    () => (structured ? scope : { ...scope, enabled: false }),
    [scope, structured],
  );
  const collection = useExtensionCollection({
    scope: collectionScope,
    point: "actions",
    payload,
    ownerItems,
    toExtensionItem,
  });
  const resolvedContributionExists = collection.items.some(
    (item) => item.source === "extension" && hasRenderableNode(item.value),
  );
  const visibleItems = collection.items.map((item) => ({
    ...item,
    value:
      item.source === "owner" &&
      item.key === legacyAnchor &&
      resolvedContributionExists
        ? structured
          ? actionContent
          : composeContent(oldActions, actionContent)
        : item.value,
  }));
  const hasVisibleOwner = ownerItems.some((item) =>
    hasRenderableNode(item.value),
  );
  const hasFooter =
    (structured && collection.loading && hasVisibleOwner) ||
    Boolean(collection.error) ||
    visibleItems.some((item) => hasRenderableNode(item.value));

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <section
        className={cn("pm-settings-section", className)}
        aria-busy={busy || undefined}
        {...scope.dataAttributes}
      >
        <CardPrimitive
          title={hasRenderableNode(title) ? <h2>{title}</h2> : undefined}
          description={description}
          footer={
            hasFooter ? (
              <>
                {structured && collection.loading ? (
                  <ExtensionLoadingState />
                ) : null}
                {collection.error ? (
                  <ExtensionErrorState error={collection.error} />
                ) : null}
                {visibleItems.map((item) => (
                  <React.Fragment key={`${item.source}:${item.key}`}>
                    {item.value}
                  </React.Fragment>
                ))}
              </>
            ) : undefined
          }
        >
          {bodyContent}
        </CardPrimitive>
      </section>
    </ExtensionOwnerProvider>
  );
}
