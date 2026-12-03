import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../button/Button";
import { Checkbox } from "../checkbox";

export interface TransferItem {
  key: string;
  title: string;
  disabled?: boolean;
}

export interface TransferProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "defaultValue" | "onChange"
  > {
  /** Additional CSS class names applied to the transfer root. */
  className?: string;
  /** Items available in the transfer source and target lists. */
  dataSource: TransferItem[];
  /** Keys currently in the target/right list. */
  value?: string[];
  /** Initial target-list keys used when the transfer is uncontrolled. */
  defaultValue?: string[];
  /** Called when the target-list keys changes. */
  onValueChange?: (value: string[]) => void;
  /** Labels displayed above the transfer source and target lists. */
  titles?: [string, string];
  /** Disables interaction with the transfer when true. */
  disabled?: boolean;
}

export const Transfer = React.forwardRef<HTMLDivElement, TransferProps>(
  (forwardedProps, ref) => {
    const { t } = useUiI18n();
    const {
      className,
      dataSource,
      value: valueProp,
      defaultValue = [],
      onValueChange,
      titles,
      disabled = false,
      ...props
    } = forwardedProps;
    const resolvedTitles: [string, string] = titles ?? [
      t("transfer.source"),
      t("transfer.target"),
    ];
    const [value = [], setValue] = useControllableState({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const [selectedKeys, setSelectedKeys] = React.useState<string[]>([]);
    const sourceTitleId = `pm-transfer-source-${React.useId()}`;
    const targetTitleId = `pm-transfer-target-${React.useId()}`;

    React.useEffect(() => {
      setSelectedKeys((keys) =>
        keys.filter((key) =>
          dataSource.some((item) => item.key === key && !item.disabled),
        ),
      );
    }, [dataSource]);

    const targetKeys = React.useMemo(() => new Set(value), [value]);
    // A preselected disabled item may remain in the target list, but must
    // never be moved by a stale checked key when the dataSource changes.
    const movableKeys = React.useMemo(
      () =>
        new Set(
          dataSource.filter((item) => !item.disabled).map((item) => item.key),
        ),
      [dataSource],
    );
    const leftDataSource = React.useMemo(
      () => dataSource.filter((item) => !targetKeys.has(item.key)),
      [dataSource, targetKeys],
    );
    const rightDataSource = React.useMemo(
      () => dataSource.filter((item) => targetKeys.has(item.key)),
      [dataSource, targetKeys],
    );

    const handleItemCheck = React.useCallback(
      (key: string) => {
        if (disabled || !movableKeys.has(key)) return;
        setSelectedKeys((previous) =>
          previous.includes(key)
            ? previous.filter((selectedKey) => selectedKey !== key)
            : [...previous, key],
        );
      },
      [disabled, movableKeys],
    );

    const moveToRight = React.useCallback(() => {
      if (disabled) return;
      const moveKeys = new Set(
        selectedKeys.filter(
          (key) => movableKeys.has(key) && !targetKeys.has(key),
        ),
      );
      if (moveKeys.size === 0) return;

      const nextTarget = dataSource
        .filter((item) => targetKeys.has(item.key) || moveKeys.has(item.key))
        .map((item) => item.key);
      // Do not discard keys the parent already owns just because their rows
      // have not arrived in the current (possibly paged) data source yet.
      const knownKeys = new Set(dataSource.map((item) => item.key));
      const unresolved = value.filter((key) => !knownKeys.has(key));
      setValue([...nextTarget, ...unresolved]);
      setSelectedKeys((previous) =>
        previous.filter((key) => !moveKeys.has(key)),
      );
    }, [
      dataSource,
      disabled,
      selectedKeys,
      setValue,
      targetKeys,
      movableKeys,
      value,
    ]);

    const moveToLeft = React.useCallback(() => {
      if (disabled) return;
      const moveKeys = new Set(
        selectedKeys.filter(
          (key) => movableKeys.has(key) && targetKeys.has(key),
        ),
      );
      if (moveKeys.size === 0) return;

      setValue(value.filter((key) => !moveKeys.has(key)));
      setSelectedKeys((previous) =>
        previous.filter((key) => !moveKeys.has(key)),
      );
    }, [disabled, movableKeys, selectedKeys, setValue, targetKeys, value]);

    const renderList = (
      data: TransferItem[],
      title: string,
      titleId: string,
    ) => {
      return (
        <div
          className="pm-transfer-list"
          role="group"
          aria-labelledby={titleId}
        >
          <div className="pm-transfer-list-header" id={titleId}>
            <span className="pm-transfer-list-title">{title}</span>
            <span className="pm-transfer-list-count" aria-hidden="true">
              {data.length}
            </span>
          </div>
          <div className="pm-transfer-list-body">
            {data.length === 0 ? (
              <div className="pm-transfer-empty">{t("transfer.empty")}</div>
            ) : (
              data.map((item) => {
                const itemDisabled = disabled || item.disabled;
                const checked = selectedKeys.includes(item.key);
                return (
                  <Checkbox
                    key={item.key}
                    checked={checked}
                    disabled={itemDisabled}
                    label={item.title}
                    fieldClassName="pm-transfer-item"
                    labelClassName="pm-transfer-item-label"
                    onCheckedChange={() => handleItemCheck(item.key)}
                  />
                );
              })
            )}
          </div>
        </div>
      );
    };

    return (
      <div
        ref={ref}
        className={cn("pm-transfer", className)}
        data-disabled={disabled || undefined}
        aria-disabled={disabled || undefined}
        {...props}
      >
        {renderList(leftDataSource, resolvedTitles[0], sourceTitleId)}
        <div className="pm-transfer-actions">
          <ButtonPrimitive
            variant="outlined"
            size="sm"
            className="pm-transfer-action"
            onClick={moveToRight}
            disabled={
              disabled ||
              !selectedKeys.some(
                (key) => movableKeys.has(key) && !targetKeys.has(key),
              )
            }
            aria-label={t("transfer.moveTo", { target: resolvedTitles[1] })}
            leading={
              <ChevronRight
                aria-hidden="true"
                className="pm-transfer-action-to-target"
              />
            }
          />
          <ButtonPrimitive
            variant="outlined"
            size="sm"
            className="pm-transfer-action"
            onClick={moveToLeft}
            disabled={
              disabled ||
              !selectedKeys.some(
                (key) => movableKeys.has(key) && targetKeys.has(key),
              )
            }
            aria-label={t("transfer.moveTo", { target: resolvedTitles[0] })}
            leading={
              <ChevronLeft
                aria-hidden="true"
                className="pm-transfer-action-to-source"
              />
            }
          />
        </div>
        {renderList(rightDataSource, resolvedTitles[1], targetTitleId)}
      </div>
    );
  },
);

Transfer.displayName = "Transfer";
