import * as React from "react";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { useUiI18n } from "../../../i18n";
import { Button } from "../../ui/button/Button";
import { Icons } from "../../ui/icons";
import type { DataTableActions } from "./DataTable";
import {
  rowActionCondition,
  validateRowActions,
  visibleRowActions,
  type DataTableRowAction,
  type DataTableRowActionErrorHandler,
} from "./rowActionModel";

const presetIcons: Record<string, React.ReactNode> = {
  open: <Icons.ArrowUpRight aria-hidden="true" />,
  view: <Icons.Eye aria-hidden="true" />,
  edit: <Icons.Pencil aria-hidden="true" />,
  enable: <Icons.Check aria-hidden="true" />,
  disable: <Icons.Ban aria-hidden="true" />,
  delete: <Icons.Trash2 aria-hidden="true" />,
};

/** Keep per-row mutation locks above cells/menus, which can unmount on rerender. */
export function useRowActionRenderer<TData>(
  actions: readonly DataTableRowAction<TData>[],
  data: readonly TData[],
  onError?: DataTableRowActionErrorHandler<TData>,
) {
  const { t } = useUiI18n();
  const inFlight = React.useRef(new Set<string>());
  const mounted = React.useRef(false);
  const [pending, setPending] = React.useState<ReadonlySet<string>>(new Set());
  const [error, setError] = React.useState<Error | null>(null);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  React.useMemo(() => validateRowActions(actions), [actions]);

  const render = React.useCallback(
    (row: TData, rowId: string, table: DataTableActions<TData>) =>
      visibleRowActions(actions, row).map((action) => {
        const busy = pending.has(rowId);
        const loading = rowActionCondition(action.loading, row);
        const disabled =
          busy || loading || rowActionCondition(action.disabled, row);
        const compiled = (
          action as DataTableRowAction<TData> & CompiledExtensionCarrier
        ).__pmExtension;
        return (
          <Button
            key={action.key}
            {...(compiled ? { __pmExtension: compiled } : {})}
            extension={action.extension ?? `row.${action.key}`}
            extensionContext={action.extensionContext?.(row)}
            instanceKey={action.instanceKey?.(row) ?? rowId}
            variant={action.variant ?? "text"}
            color={
              action.color ??
              (action.key === "delete" ? "destructive" : "default")
            }
            size="sm"
            justify="start"
            leading={
              action.icon === undefined ? presetIcons[action.key] : action.icon
            }
            disabled={disabled}
            loading={loading}
            aria-label={
              typeof action.ariaLabel === "function"
                ? action.ariaLabel(row)
                : action.ariaLabel
            }
            actionData={row}
            action={async () => {
              // Recheck live conditions as well as the synchronous row lock.
              if (
                inFlight.current.has(rowId) ||
                rowActionCondition(action.disabled, row) ||
                rowActionCondition(action.loading, row) ||
                rowActionCondition(action.hidden, row)
              )
                return;
              inFlight.current.add(rowId);
              if (mounted.current) {
                setPending(new Set(inFlight.current));
                setError(null);
              }
              try {
                return await action.onSelect(row, table);
              } finally {
                inFlight.current.delete(rowId);
                if (mounted.current) setPending(new Set(inFlight.current));
              }
            }}
            onActionError={(cause) => {
              if (!mounted.current) return;
              setError(cause);
              // A notification failure must not become an unhandled rejection.
              try {
                void Promise.resolve(onError?.(cause, action, row)).catch(
                  () => undefined,
                );
              } catch {
                /* original error remains visible */
              }
            }}
          >
            {typeof action.label === "function"
              ? action.label(row)
              : (action.label ?? t(`actions.${action.key}`))}
          </Button>
        );
      }),
    [actions, onError, pending, t],
  );

  let maxVisibleActions = 0;
  for (const row of data) {
    maxVisibleActions = Math.max(
      maxVisibleActions,
      visibleRowActions(actions, row).length,
    );
    // Stop as soon as we have found the largest possible visible action set.
    if (maxVisibleActions === actions.length) break;
  }
  return {
    render,
    error,
    maxVisibleActions,
    hasActions: maxVisibleActions > 0,
  };
}
