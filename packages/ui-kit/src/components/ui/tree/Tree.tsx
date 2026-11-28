import { ChevronRight, File, Folder } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";

export interface TreeDataNode {
  key: string;
  title: React.ReactNode;
  /** Accessible fallback when `title` is not plain text. */
  ariaLabel?: string;
  children?: TreeDataNode[];
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TreeProps extends Pick<
  React.AriaAttributes,
  "aria-label" | "aria-labelledby"
> {
  /** Additional CSS class names applied to the tree root. */
  className?: string;
  /** Hierarchical node data rendered by the tree control. */
  treeData: TreeDataNode[];
  /** Controlled set of selected tree node keys. */
  selectedKeys?: string[];
  /** Initial selected tree node keys when selection is uncontrolled. */
  defaultSelectedKeys?: string[];
  /** Called when the selected tree node keys change. */
  onSelectedKeysChange?: (selectedKeys: string[]) => void;
  /** Controlled set of expanded tree node keys. */
  expandedKeys?: string[];
  /** Initial expanded tree node keys when expansion is uncontrolled. */
  defaultExpandedKeys?: string[];
  /** Called when the expanded tree node keys change. */
  onExpandedKeysChange?: (expandedKeys: string[]) => void;
  /** Allows multiple values or files to be selected when true. */
  multiple?: boolean;
  /** Expands every tree node on initial render when true. */
  defaultExpandAll?: boolean;
  /** Allows non-leaf tree nodes to be selected as values. */
  allowParentSelection?: boolean;
}

interface VisibleTreeNode {
  node: TreeDataNode;
  level: number;
  parentKey?: string;
  posInSet: number;
  setSize: number;
}

function collectExpandableKeys(nodes: readonly TreeDataNode[]): string[] {
  const keys: string[] = [];

  for (const node of nodes) {
    if (node.children?.length) {
      keys.push(node.key, ...collectExpandableKeys(node.children));
    }
  }

  return keys;
}

function collectParentKeys(
  nodes: readonly TreeDataNode[],
  parentKey: string | undefined,
  parents: Map<string, string | undefined>,
) {
  for (const node of nodes) {
    parents.set(node.key, parentKey);
    if (node.children?.length) {
      collectParentKeys(node.children, node.key, parents);
    }
  }
}

function flattenVisibleNodes(
  nodes: readonly TreeDataNode[],
  expandedKeys: readonly string[],
  level = 1,
  parentKey?: string,
): VisibleTreeNode[] {
  const visible: VisibleTreeNode[] = [];
  const setSize = nodes.length;

  nodes.forEach((node, index) => {
    visible.push({
      node,
      level,
      parentKey,
      posInSet: index + 1,
      setSize,
    });

    if (node.children?.length && expandedKeys.includes(node.key)) {
      visible.push(
        ...flattenVisibleNodes(
          node.children,
          expandedKeys,
          level + 1,
          node.key,
        ),
      );
    }
  });

  return visible;
}

function nodeLabel(node: TreeDataNode, fallback: string) {
  return (
    node.ariaLabel ??
    (typeof node.title === "string" || typeof node.title === "number"
      ? String(node.title)
      : fallback)
  );
}

export const Tree = React.forwardRef<HTMLDivElement, TreeProps>(
  (
    {
      className,
      treeData,
      selectedKeys: selectedKeysProp,
      defaultSelectedKeys = [],
      onSelectedKeysChange,
      expandedKeys: expandedKeysProp,
      defaultExpandedKeys,
      onExpandedKeysChange,
      multiple = false,
      defaultExpandAll = false,
      allowParentSelection = false,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const initialExpandedKeys = React.useMemo(
      () =>
        defaultExpandedKeys ??
        (defaultExpandAll ? collectExpandableKeys(treeData) : []),
      [defaultExpandAll, defaultExpandedKeys, treeData],
    );
    const [selectedKeys = [], setSelectedKeys] = useControllableState<string[]>(
      {
        value: selectedKeysProp,
        defaultValue: defaultSelectedKeys,
        onChange: onSelectedKeysChange,
      },
    );
    const [expandedKeys = [], setExpandedKeys] = useControllableState<string[]>(
      {
        value: expandedKeysProp,
        defaultValue: initialExpandedKeys,
        onChange: onExpandedKeysChange,
      },
    );

    const visibleNodes = React.useMemo(
      () => flattenVisibleNodes(treeData, expandedKeys),
      [expandedKeys, treeData],
    );
    const parentKeys = React.useMemo(() => {
      const parents = new Map<string, string | undefined>();
      collectParentKeys(treeData, undefined, parents);
      return parents;
    }, [treeData]);
    const visibleKeys = React.useMemo(
      () => new Set(visibleNodes.map(({ node }) => node.key)),
      [visibleNodes],
    );
    const itemRefs = React.useRef(new Map<string, HTMLDivElement>());
    const [focusedKey, setFocusedKey] = React.useState<string | undefined>(
      () =>
        (selectedKeysProp ?? defaultSelectedKeys).find((key) =>
          visibleKeys.has(key),
        ) ??
        visibleNodes[0]?.node.key,
    );

    React.useEffect(() => {
      if (visibleNodes.length === 0) {
        if (focusedKey !== undefined) setFocusedKey(undefined);
        return;
      }
      if (focusedKey && visibleKeys.has(focusedKey)) return;

      let candidate = focusedKey ? parentKeys.get(focusedKey) : undefined;
      while (candidate && !visibleKeys.has(candidate)) {
        candidate = parentKeys.get(candidate);
      }
      setFocusedKey(
        candidate ??
          selectedKeys.find((key) => visibleKeys.has(key)) ??
          visibleNodes[0]?.node.key,
      );
    }, [focusedKey, parentKeys, selectedKeys, visibleKeys, visibleNodes]);

    const focusItem = React.useCallback((key: string) => {
      setFocusedKey(key);
      itemRefs.current.get(key)?.focus();
    }, []);

    const handleSelect = React.useCallback(
      (node: TreeDataNode) => {
        if (node.disabled) return;
        const hasChildren = Boolean(node.children?.length);
        if (hasChildren && !allowParentSelection) return;

        setSelectedKeys((current) => {
          const keys = current ?? [];
          return multiple
            ? keys.includes(node.key)
              ? keys.filter((selectedKey) => selectedKey !== node.key)
              : [...keys, node.key]
            : [node.key];
        });
      },
      [allowParentSelection, multiple, setSelectedKeys],
    );

    const handleExpand = React.useCallback(
      (node: TreeDataNode, nextExpanded?: boolean) => {
        if (node.disabled || !node.children?.length) return;
        setExpandedKeys((current) => {
          const keys = current ?? [];
          const isExpanded = keys.includes(node.key);
          const shouldExpand = nextExpanded ?? !isExpanded;
          if (shouldExpand === isExpanded) return keys;
          return shouldExpand
            ? [...keys, node.key]
            : keys.filter((expandedKey) => expandedKey !== node.key);
        });
      },
      [setExpandedKeys],
    );

    const handleKeyDown = React.useCallback(
      (item: VisibleTreeNode, event: React.KeyboardEvent<HTMLDivElement>) => {
        const { node } = item;
        const index = visibleNodes.findIndex(
          ({ node: candidate }) => candidate.key === node.key,
        );
        if (index < 0) return;

        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expandedKeys.includes(node.key);
        const isSelectable = !hasChildren || allowParentSelection;
        // ARIA tree horizontal directions mirror in right-to-left layouts.
        const explicitDirection = event.currentTarget.closest<HTMLElement>(
          "[dir]",
        )?.dir;
        const isRtl =
          (explicitDirection ??
            event.currentTarget.ownerDocument.defaultView?.getComputedStyle(
              event.currentTarget,
            ).direction) === "rtl";

        const moveToIndex = (nextIndex: number) => {
          const target = visibleNodes[nextIndex]?.node;
          if (target) focusItem(target.key);
        };

        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            moveToIndex(Math.min(visibleNodes.length - 1, index + 1));
            return;
          case "ArrowUp":
            event.preventDefault();
            moveToIndex(Math.max(0, index - 1));
            return;
          case "Home":
            event.preventDefault();
            moveToIndex(0);
            return;
          case "End":
            event.preventDefault();
            moveToIndex(visibleNodes.length - 1);
            return;
          case "ArrowRight":
          case "ArrowLeft":
            if (event.key === (isRtl ? "ArrowLeft" : "ArrowRight")) {
              if (!hasChildren) return;
              event.preventDefault();
              if (!isExpanded) {
                handleExpand(node, true);
              } else if (node.children?.[0]) {
                focusItem(node.children[0].key);
              }
            } else {
              event.preventDefault();
              if (hasChildren && isExpanded) {
                handleExpand(node, false);
              } else if (item.parentKey) {
                focusItem(item.parentKey);
              }
            }
            return;
          case "Enter":
          case " ":
            event.preventDefault();
            if (isSelectable) {
              handleSelect(node);
            } else if (hasChildren) {
              handleExpand(node);
            }
            return;
          default:
            return;
        }
      },
      [
        allowParentSelection,
        expandedKeys,
        focusItem,
        handleExpand,
        handleSelect,
        visibleNodes,
      ],
    );

    return (
      <div
        ref={ref}
        className={cn("pm-tree", className)}
        role="tree"
        aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? t("tree.label"))}
        aria-labelledby={ariaLabelledBy}
        aria-multiselectable={multiple || undefined}
      >
        {visibleNodes.map((item) => {
          const { node, level, posInSet, setSize } = item;
          const hasChildren = Boolean(node.children?.length);
          const isExpanded = expandedKeys.includes(node.key);
          const isSelected = selectedKeys.includes(node.key);
          const isSelectable = !hasChildren || allowParentSelection;
          const label = nodeLabel(node, t("tree.node"));

          return (
            <div
              key={node.key}
              ref={(element) => {
                if (element) itemRefs.current.set(node.key, element);
                else itemRefs.current.delete(node.key);
              }}
              role="treeitem"
              className="pm-tree-node"
              tabIndex={focusedKey === node.key ? 0 : -1}
              aria-level={level}
              aria-posinset={posInSet}
              aria-setsize={setSize}
              aria-expanded={hasChildren ? isExpanded : undefined}
              aria-selected={isSelectable ? isSelected : undefined}
              aria-disabled={node.disabled || undefined}
              aria-label={label}
              data-selected={isSelected || undefined}
              data-selectable={isSelectable || undefined}
              data-disabled={node.disabled || undefined}
              style={
                {
                  "--pm-tree-node-level": level - 1,
                } as React.CSSProperties
              }
              onFocus={() => setFocusedKey(node.key)}
              onKeyDown={(event) => handleKeyDown(item, event)}
              onClick={(event) => {
                if (node.disabled) return;
                focusItem(node.key);
                if (
                  (event.target as HTMLElement).closest(".pm-tree-switcher")
                ) {
                  handleExpand(node);
                  return;
                }
                if (isSelectable) handleSelect(node);
                else if (hasChildren) handleExpand(node);
              }}
            >
              <span
                className="pm-tree-switcher"
                data-expanded={isExpanded || undefined}
                data-actionable={
                  hasChildren && !node.disabled ? "true" : undefined
                }
                aria-hidden="true"
              >
                {hasChildren ? <ChevronRight /> : null}
              </span>
              <span className="pm-tree-content">
                <span className="pm-tree-icon" aria-hidden="true">
                  {node.icon ?? (hasChildren ? <Folder /> : <File />)}
                </span>
                <span className="pm-tree-label">{node.title}</span>
              </span>
            </div>
          );
        })}
      </div>
    );
  },
);

Tree.displayName = "Tree";
