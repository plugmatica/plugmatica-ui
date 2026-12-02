import { ChevronRight, House, MoreHorizontal } from "lucide-react";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { isPlainPrimaryClick, useUiNavigation } from "../../../navigation";
import { clientNavigationPath } from "../../../navigation-path";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../overlay/dropdown-menu";

export interface BreadcrumbItem {
  /** Stable identity when breadcrumb items are reordered. */
  key?: React.Key;
  /**
   * The label to display.
   */
  label: React.ReactNode;
  /**
   * URL the item links to. If omitted, it renders as a plain text (BreadcrumbPage).
   */
  href?: string;
  /**
   * If true, this item is the current page.
   */
  isCurrent?: boolean;
  /**
   * If true, it renders an ellipsis instead of a label.
   */
  isEllipsis?: boolean;
}

export interface BreadcrumbProps extends Omit<
  React.ComponentPropsWithoutRef<"nav">,
  "children"
> {
  /**
   * Array of breadcrumb items. The first item is treated as the root destination
   * and receives the canonical home icon.
   */
  items: BreadcrumbItem[];
  /**
   * Custom separator between items.
   * @defaultValue <ChevronRight />
   */
  separator?: React.ReactNode;
  /**
   * Optional className for the list container.
   */
  listClassName?: string;
}

type Navigate = ReturnType<typeof useUiNavigation>;

function handleBreadcrumbLinkClick(
  event: React.MouseEvent<HTMLAnchorElement>,
  navigate: Navigate,
) {
  if (!navigate || !isPlainPrimaryClick(event)) return;

  const anchor = event.currentTarget;
  if (
    (anchor.target && anchor.target !== "_self") ||
    anchor.hasAttribute("download")
  ) {
    return;
  }

  const clientPath = clientNavigationPath(anchor.href, window.location.href);
  if (!clientPath) return;

  event.preventDefault();
  void navigate(clientPath);
}

interface BreadcrumbOverflowMenuProps {
  items: BreadcrumbItem[];
  className: string;
  navigate: Navigate;
  label: string;
}

function BreadcrumbOverflowMenu({
  items,
  className,
  navigate,
  label,
}: BreadcrumbOverflowMenuProps) {
  if (items.length === 0) return null;

  return (
    <li className={cn("pm-breadcrumb-responsive-overflow", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="pm-breadcrumb-overflow-trigger"
            aria-label={label}
          >
            <MoreHorizontal aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="pm-breadcrumb-overflow-menu"
        >
          {items.map((item, index) => {
            const key = item.key ?? item.href ?? index;

            if (item.href && !item.isCurrent && !item.isEllipsis) {
              return (
                <DropdownMenuItem key={key} asChild>
                  <a
                    href={item.href}
                    className="pm-breadcrumb-overflow-link"
                    onClick={(event) =>
                      handleBreadcrumbLinkClick(event, navigate)
                    }
                  >
                    {item.label}
                  </a>
                </DropdownMenuItem>
              );
            }

            return (
              <DropdownMenuItem key={key} disabled>
                {item.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

/**
 * High-level Breadcrumb component.
 *
 * @example
 * ```tsx
 * <Breadcrumb
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Components', href: '/components' },
 *     { label: 'Breadcrumb', isCurrent: true },
 *   ]}
 * />
 * ```
 */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  (
    { items, separator = <ChevronRight />, className, listClassName, ...props },
    ref,
  ) => {
    const { t } = useUiI18n();
    const navigate = useUiNavigation();
    const earlyAncestors = items
      .slice(1, -2)
      .filter((item) => !item.isEllipsis);
    const allAncestors = items.slice(1, -1).filter((item) => !item.isEllipsis);

    return (
      <nav
        ref={ref}
        aria-label={t("breadcrumb.label")}
        className={cn("pm-breadcrumb", className)}
        data-breadcrumb-short={items.length <= 2 ? "" : undefined}
        {...props}
      >
        <ol className={cn("pm-breadcrumb-list", listClassName)}>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const isParent = items.length > 2 && index === items.length - 2;
            const position =
              index === 0
                ? "first"
                : isLast
                  ? "current"
                  : isParent
                    ? "parent"
                    : "middle";

            return (
              <React.Fragment key={item.key ?? item.href ?? index}>
                <li
                  className="pm-breadcrumb-item"
                  data-breadcrumb-position={position}
                >
                  {item.isEllipsis ? (
                    <span
                      aria-label={t("breadcrumb.collapsed")}
                      className="pm-breadcrumb-ellipsis"
                    >
                      <MoreHorizontal aria-hidden="true" />
                    </span>
                  ) : item.href && !item.isCurrent ? (
                    <a
                      href={item.href}
                      className={cn(
                        "pm-breadcrumb-link",
                        index === 0 && "pm-breadcrumb-root-link",
                      )}
                      aria-label={
                        index === 0
                          ? typeof item.label === "string"
                            ? item.label
                            : t("breadcrumb.home")
                          : undefined
                      }
                      onClick={(event) =>
                        handleBreadcrumbLinkClick(event, navigate)
                      }
                    >
                      {index === 0 ? (
                        <House
                          className="pm-breadcrumb-home-icon"
                          aria-hidden="true"
                        />
                      ) : null}

                      <span
                        className={cn(
                          "pm-breadcrumb-label",
                          index === 0 && "pm-breadcrumb-root-label",
                        )}
                      >
                        {item.label}
                      </span>
                    </a>
                  ) : (
                    <span
                      aria-current={
                        item.isCurrent || isLast ? "page" : undefined
                      }
                      className="pm-breadcrumb-page"
                    >
                      <span className="pm-breadcrumb-label">{item.label}</span>
                    </span>
                  )}
                </li>
                {!isLast && (
                  <li
                    role="presentation"
                    aria-hidden="true"
                    className="pm-breadcrumb-separator"
                    data-after-position={position}
                  >
                    {separator}
                  </li>
                )}
                {index === 0 ? (
                  <>
                    <BreadcrumbOverflowMenu
                      items={earlyAncestors}
                      className="pm-breadcrumb-responsive-overflow-medium"
                      navigate={navigate}
                      label={t("breadcrumb.showHidden")}
                    />
                    {earlyAncestors.length > 0 ? (
                      <li
                        role="presentation"
                        aria-hidden="true"
                        className="pm-breadcrumb-responsive-separator pm-breadcrumb-responsive-separator-medium"
                      >
                        {separator}
                      </li>
                    ) : null}
                    <BreadcrumbOverflowMenu
                      items={allAncestors}
                      className="pm-breadcrumb-responsive-overflow-narrow"
                      navigate={navigate}
                      label={t("breadcrumb.showHidden")}
                    />
                    {allAncestors.length > 0 ? (
                      <li
                        role="presentation"
                        aria-hidden="true"
                        className="pm-breadcrumb-responsive-separator pm-breadcrumb-responsive-separator-narrow"
                      >
                        {separator}
                      </li>
                    ) : null}
                  </>
                ) : null}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumb.displayName = "Breadcrumb";

export default Breadcrumb;
