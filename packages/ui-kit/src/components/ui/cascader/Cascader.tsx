import { ChevronDown, ChevronRight } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";

export interface CascaderOption {
  label: string;
  value: string;
  children?: CascaderOption[];
  disabled?: boolean;
}

export interface CascaderProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "defaultValue" | "onChange" | "value"
  > {
  /** Additional CSS class names applied to the cascader root. */
  className?: string;
  /** Options available for selection in the cascader. */
  options: CascaderOption[];
  /** Controlled selected option path. */
  value?: string[];
  /** Initial selected option path used when the cascader is uncontrolled. */
  defaultValue?: string[];
  /** Called when the selected option path changes. */
  onValueChange?: (value: string[]) => void;
  /** Placeholder text shown when the cascader has no selected value. */
  placeholder?: string;
  /** Disables interaction with the cascader when true. */
  disabled?: boolean;
}

const EMPTY_PATH: string[] = [];

function optionRefKey(level: number, value: string) {
  return `${level}:${value}`;
}

export const Cascader = React.forwardRef<HTMLButtonElement, CascaderProps>(
  (forwardedProps, ref) => {
    const { t } = useUiI18n();
    const {
      className,
      options,
      value: valueProp,
      defaultValue = EMPTY_PATH,
      onValueChange,
      placeholder,
      disabled = false,
      ...props
    } = forwardedProps;
    const effectivePlaceholder = placeholder ?? t("select.placeholder");
    const [value = EMPTY_PATH, setValue] = useControllableState({
      value: valueProp,
      controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
      defaultValue,
      onChange: onValueChange,
    });
    const [isOpen, setIsOpen] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement>(null);
    // Popover portals to document.body, which does not inherit an embedded
    // plugin's `dir`. Carry the trigger's actual direction into that portal.
    const [menuDirection, setMenuDirection] = React.useState<"ltr" | "rtl">(
      "ltr",
    );
    const [activePath, setActivePath] = React.useState<string[]>(value);
    const optionRefs = React.useRef(new Map<string, HTMLButtonElement>());
    const [pendingFocus, setPendingFocus] = React.useState<{
      level: number;
      value: string;
    } | null>(null);

    React.useEffect(() => {
      if (disabled) setIsOpen(false);
    }, [disabled]);

    React.useEffect(() => setActivePath(value), [value]);

    const menus = React.useMemo(() => {
      const result: CascaderOption[][] = [options];
      let currentOptions = options;
      for (const currentValue of activePath) {
        const found = currentOptions.find(
          (option) => option.value === currentValue,
        );
        if (!found?.children?.length) break;
        result.push(found.children);
        currentOptions = found.children;
      }
      return result;
    }, [activePath, options]);

    React.useLayoutEffect(() => {
      if (!pendingFocus) return;
      const node = optionRefs.current.get(
        optionRefKey(pendingFocus.level, pendingFocus.value),
      );
      if (!node) return;
      node.focus();
      setPendingFocus(null);
    }, [menus, pendingFocus]);

    const activateOption = React.useCallback(
      (option: CascaderOption, level: number, focusChild = false) => {
        if (disabled || option.disabled) return;
        const nextPath = [...activePath.slice(0, level), option.value];
        setActivePath(nextPath);
        if (!option.children?.length) {
          setValue(nextPath);
          setIsOpen(false);
          return;
        }
        if (focusChild) {
          const firstChild = option.children.find((child) => !child.disabled);
          if (firstChild) {
            setPendingFocus({ level: level + 1, value: firstChild.value });
          }
        }
      },
      [activePath, disabled, setValue],
    );

    const moveWithinMenu = React.useCallback(
      (menu: CascaderOption[], option: CascaderOption, direction: -1 | 1) => {
        const index = menu.findIndex(
          (candidate) => candidate.value === option.value,
        );
        for (
          let nextIndex = index + direction;
          nextIndex >= 0 && nextIndex < menu.length;
          nextIndex += direction
        ) {
          if (!menu[nextIndex].disabled) return menu[nextIndex];
        }
        return option;
      },
      [],
    );

    const handleItemKeyDown = React.useCallback(
      (
        event: React.KeyboardEvent<HTMLButtonElement>,
        option: CascaderOption,
        level: number,
        menu: CascaderOption[],
      ) => {
        let target: CascaderOption | undefined;
        const explicitDir = event.currentTarget
          .closest("[dir]")
          ?.getAttribute("dir");
        const isRtl =
          explicitDir === "rtl" ||
          (explicitDir !== "ltr" &&
            getComputedStyle(event.currentTarget).direction === "rtl");
        const forwardKey = isRtl ? "ArrowLeft" : "ArrowRight";
        const backKey = isRtl ? "ArrowRight" : "ArrowLeft";
        if (event.key === forwardKey) {
          if (!option.children?.length || option.disabled) return;
          event.preventDefault();
          activateOption(option, level, true);
          return;
        }
        if (event.key === backKey) {
          if (level === 0) return;
          const parentValue = activePath[level - 1];
          if (!parentValue) return;
          event.preventDefault();
          setPendingFocus({ level: level - 1, value: parentValue });
          return;
        }
        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            target = moveWithinMenu(menu, option, 1);
            break;
          case "ArrowUp":
            event.preventDefault();
            target = moveWithinMenu(menu, option, -1);
            break;
          case "Home":
            event.preventDefault();
            target = menu.find((candidate) => !candidate.disabled);
            break;
          case "End":
            event.preventDefault();
            target = [...menu]
              .reverse()
              .find((candidate) => !candidate.disabled);
            break;
          case "Enter":
          case " ":
            event.preventDefault();
            activateOption(option, level, Boolean(option.children?.length));
            return;
          default:
            return;
        }

        if (target) {
          optionRefs.current.get(optionRefKey(level, target.value))?.focus();
        }
      },
      [activateOption, activePath, moveWithinMenu],
    );

    const selectedLabel = React.useMemo(() => {
      if (value.length === 0) return null;
      const labels: string[] = [];
      let currentOptions = options;
      for (const currentValue of value) {
        const found = currentOptions.find(
          (option) => option.value === currentValue,
        );
        if (!found) break;
        labels.push(found.label);
        currentOptions = found.children ?? [];
      }
      return labels.length ? labels.join(" / ") : null;
    }, [options, value]);

    return (
      <div ref={rootRef} className={cn("pm-cascader", className)}>
        <Popover
          open={isOpen}
          onOpenChange={(open) => {
            if (disabled) return;
            setIsOpen(open);
            if (open) {
              const trigger = rootRef.current?.querySelector(
                ".pm-cascader-trigger",
              );
              const explicitDir = trigger
                ?.closest("[dir]")
                ?.getAttribute("dir");
              const rtl =
                explicitDir === "rtl" ||
                (explicitDir !== "ltr" &&
                  trigger &&
                  getComputedStyle(trigger).direction === "rtl");
              setMenuDirection(rtl ? "rtl" : "ltr");
              setActivePath(value);
            }
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={ref}
              type="button"
              className="pm-cascader-trigger"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              {...props}
            >
              {selectedLabel ? (
                <span className="pm-cascader-value">{selectedLabel}</span>
              ) : (
                <span className="pm-cascader-placeholder">
                  {effectivePlaceholder}
                </span>
              )}
              <ChevronDown className="pm-cascader-icon" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            dir={menuDirection}
            className="pm-cascader-menus"
            align="start"
            onOpenAutoFocus={(event) => {
              const firstMenu = menus[0] ?? [];
              const preferred =
                firstMenu.find(
                  (option) =>
                    option.value === activePath[0] && !option.disabled,
                ) ?? firstMenu.find((option) => !option.disabled);
              if (!preferred) return;
              const node = optionRefs.current.get(
                optionRefKey(0, preferred.value),
              );
              if (!node) return;
              event.preventDefault();
              node.focus();
            }}
          >
            {menus.map((menuOptions, level) => (
              <div
                key={level}
                className="pm-cascader-menu"
                role="listbox"
                aria-label={t("cascader.level", { level: level + 1 })}
              >
                {menuOptions.map((option) => {
                  const isActive = activePath[level] === option.value;
                  const isSelected = value[level] === option.value;
                  const isTerminalSelected =
                    isSelected &&
                    level === value.length - 1 &&
                    !option.children?.length;
                  return (
                    <button
                      ref={(node) => {
                        const key = optionRefKey(level, option.value);
                        if (node) optionRefs.current.set(key, node);
                        else optionRefs.current.delete(key);
                      }}
                      key={option.value}
                      type="button"
                      role="option"
                      className="pm-cascader-item"
                      data-active={isActive}
                      data-selected={isSelected}
                      data-terminal-selected={isTerminalSelected || undefined}
                      aria-selected={isSelected}
                      disabled={disabled || option.disabled}
                      onClick={() => activateOption(option, level)}
                      onKeyDown={(event) =>
                        handleItemKeyDown(event, option, level, menuOptions)
                      }
                    >
                      <span>{option.label}</span>
                      {option.children?.length ? (
                        <ChevronRight aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);

Cascader.displayName = "Cascader";
