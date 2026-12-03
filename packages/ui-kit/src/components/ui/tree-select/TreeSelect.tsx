import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../foundations/lib/cn";
import { useInheritedDirection } from "../../../foundations/lib/useInheritedDirection";
import { useUiI18n } from "../../../i18n";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";
import { Tree, TreeDataNode } from "../tree";

export interface TreeSelectProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "defaultValue" | "onChange" | "value"
  > {
  /** Additional CSS class names applied to the tree select root. */
  className?: string;
  /** Hierarchical node data rendered by the tree control. */
  treeData: TreeDataNode[];
  /** Controlled selected node key. */
  value?: string;
  /** Initial selected node key used when the tree select is uncontrolled. */
  defaultValue?: string;
  /** Called when the selected node key changes. */
  onValueChange?: (value: string) => void;
  /** Placeholder text shown when the tree select has no selected value. */
  placeholder?: string;
  /** Disables interaction with the tree select when true. */
  disabled?: boolean;
  /** Allows non-leaf tree nodes to be selected as values. */
  allowParentSelection?: boolean;
}

const findNodeTitle = (
  data: TreeDataNode[],
  key: string,
): React.ReactNode | null => {
  for (const node of data) {
    if (node.key === key) return node.title;
    if (node.children) {
      const found = findNodeTitle(node.children, key);
      if (found !== null) return found;
    }
  }
  return null;
};

/** Find the expanded branch needed to expose a nested selected value. */
function getAncestorKeys(
  nodes: readonly TreeDataNode[],
  value?: string,
): string[] {
  if (value === undefined) return [];
  const visit = (branch: readonly TreeDataNode[]): string[] | undefined => {
    for (const node of branch) {
      if (node.key === value) return [];
      const nested = node.children?.length ? visit(node.children) : undefined;
      if (nested !== undefined) return [node.key, ...nested];
    }
    return undefined;
  };
  return visit(nodes) ?? [];
}

export const TreeSelect = React.forwardRef<HTMLButtonElement, TreeSelectProps>(
  (forwardedProps, ref) => {
    const { t } = useUiI18n();
    const {
      className,
      treeData,
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder,
      disabled = false,
      allowParentSelection = false,
      ...props
    } = forwardedProps;
    const effectivePlaceholder = placeholder ?? t("select.placeholder");
    const [value, setValue] = useControllableState({
      value: valueProp,
      controlled: Object.prototype.hasOwnProperty.call(forwardedProps, "value"),
      defaultValue,
      onChange: onValueChange,
    });

    const [isOpen, setIsOpen] = React.useState(false);
    const contentRef = React.useRef<HTMLDivElement>(null);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const direction = useInheritedDirection(
      rootRef,
      props.dir === "ltr" || props.dir === "rtl" ? props.dir : undefined,
      true,
    );
    React.useEffect(() => {
      if (disabled) setIsOpen(false);
    }, [disabled]);

    const selectedTitle =
      value !== undefined ? findNodeTitle(treeData, value) : null;
    const initiallyExpanded = React.useMemo(
      () => getAncestorKeys(treeData, value),
      [treeData, value],
    );

    return (
      <div ref={rootRef} className={cn("pm-tree-select", className)}>
        <Popover
          open={isOpen}
          onOpenChange={(open) => {
            if (!disabled) setIsOpen(open);
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={ref}
              type="button"
              className="pm-tree-select-trigger"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="tree"
              {...props}
            >
              {selectedTitle !== null && selectedTitle !== undefined ? (
                <span className="pm-tree-select-value">{selectedTitle}</span>
              ) : (
                <span className="pm-tree-select-placeholder">
                  {effectivePlaceholder}
                </span>
              )}
              <ChevronDown className="pm-tree-select-icon" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            ref={contentRef}
            dir={direction}
            className="pm-tree-select-content"
            align="start"
            onOpenAutoFocus={(event) => {
              // Radix focuses the content by default; focus the actual treeitem
              // instead, so the first arrow key can navigate the treeview.
              event.preventDefault();
              const rovingItem = contentRef.current?.querySelector<HTMLElement>(
                '[role="treeitem"][tabindex="0"]',
              );
              (rovingItem ?? contentRef.current)?.focus();
            }}
          >
            <Tree
              aria-label={t("treeSelect.options")}
              treeData={treeData}
              selectedKeys={value !== undefined ? [value] : []}
              defaultExpandedKeys={initiallyExpanded}
              allowParentSelection={allowParentSelection}
              onSelectedKeysChange={(keys) => {
                const nextValue = keys[0];
                if (!nextValue) return;
                setValue(nextValue);
                setIsOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);

TreeSelect.displayName = "TreeSelect";
