import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Icons } from "../../ui/icons/index";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../ui/select/index";
import { normalizePagination, resolvePageSizeOptions } from "./paginationModel";

export interface PaginationProps extends React.ComponentPropsWithoutRef<"nav"> {
  /**
   * Total number of data items.
   * @defaultValue 0
   */
  total?: number;
  /**
   * Current page number. Public page numbers are 1-based.
   * @defaultValue 1
   */
  page?: number;
  /**
   * Number of data items per page.
   * @defaultValue 10
   */
  pageSize?: number;
  /**
   * Called with the next 1-based page number.
   */
  onPageChange?: (page: number) => void;
  /**
   * Whether to hide the pagination when there is only one page.
   * @defaultValue false
   */
  hideOnSinglePage?: boolean;
  /** Explicit page count for server pagination. Use -1 when the total is unknown. Overrides total. */
  pageCount?: number;
  /** Show disabled controls and page 0 of 0 for an empty result set. @defaultValue false */
  showWhenEmpty?: boolean;
  /** Numbered navigation or compact arrow controls. @defaultValue "numbered" */
  variant?: "numbered" | "compact";
  /** Include first/last jump controls. Last is disabled when the count is unknown. */
  showFirstLast?: boolean;
  /** Show localized current page / page count. @defaultValue false */
  showPageStatus?: boolean;
  /** Page size choices. The current size is always included. */
  pageSizeOptions?: readonly number[];
  /** Enables the page-size selector. The host owns the page reset or retention policy. */
  onPageSizeChange?: (pageSize: number) => void;
}

/**
 * High-level, 1-based Pagination component.
 *
 * @example
 * ```tsx
 * <Pagination
 *   total={50}
 *   page={1}
 *   pageSize={10}
 *   onPageChange={setPage}
 * />
 * ```
 */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      total = 0,
      page = 1,
      pageSize = 10,
      onPageChange,
      hideOnSinglePage = false,
      pageCount: explicitPageCount,
      showWhenEmpty = false,
      variant = "numbered",
      showFirstLast = false,
      showPageStatus = false,
      pageSizeOptions,
      onPageSizeChange,
      className,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const { safePageSize, pageCount, safePage, known, canPrevious, canNext } =
      normalizePagination(total, page, pageSize, explicitPageCount);
    if (
      (pageCount === 0 && !showWhenEmpty) ||
      (hideOnSinglePage && known && pageCount === 1)
    ) {
      return null;
    }

    const handlePageChange = (nextPage: number) => {
      if (
        Number.isSafeInteger(nextPage) &&
        nextPage >= 1 &&
        (!known || nextPage <= pageCount) &&
        nextPage !== safePage
      ) {
        onPageChange?.(nextPage);
      }
    };
    const renderNumbers = variant === "numbered" && known && pageCount > 0;
    const renderStatus = showPageStatus || variant === "compact" || !known;
    const sizes = resolvePageSizeOptions(safePageSize, pageSizeOptions);
    const pageStatus = t("table.page", {
      page: safePage,
      total: known ? pageCount : "?",
    });

    const renderPageItems = () => {
      const items: React.ReactNode[] = [];
      const buffer = 2;
      // Iterate only the visible range: even very large totals must not make
      // rendering proportional to the number of pages in an API response.
      const visible = new Set<number>([1, pageCount]);
      // Use bounded offsets around the *requested page*, not a clamped
      // starting page: pages near the edges must retain their old range.
      // Offset iteration also terminates for non-incrementable huge numbers.
      for (let offset = -buffer; offset <= buffer; offset += 1) {
        const candidate = safePage + offset;
        if (candidate >= 1 && candidate <= pageCount) visible.add(candidate);
      }
      const pages = [...visible].sort((a, b) => a - b);

      pages.forEach((currentPage, index) => {
        const previousPage = pages[index - 1];
        if (previousPage !== undefined && currentPage - previousPage > 1) {
          items.push(
            <li
              key={`gap-${previousPage}-${currentPage}`}
              className="pm-pagination-item"
              data-page-ellipsis="true"
            >
              <span
                className="pm-pagination-ellipsis"
                role="img"
                aria-label={t("pagination.morePages")}
              >
                <Icons.MoreHorizontal aria-hidden="true" />
              </span>
            </li>,
          );
        }

        items.push(
          <li
            key={currentPage}
            className="pm-pagination-item"
            data-page-distance={Math.abs(currentPage - safePage)}
            data-page-edge={
              currentPage === 1 || currentPage === pageCount
                ? "true"
                : undefined
            }
          >
            <button
              type="button"
              onClick={() => handlePageChange(currentPage)}
              aria-current={currentPage === safePage ? "page" : undefined}
              aria-label={t("pagination.goToPage", { page: currentPage })}
              className={cn(
                "pm-pagination-link",
                currentPage === safePage && "pm-pagination-link--active",
              )}
              data-size="md"
            >
              {currentPage}
            </button>
          </li>,
        );
      });
      return items;
    };

    return (
      <nav
        ref={ref}
        aria-label={t("pagination.label")}
        className={cn("pm-pagination", className)}
        data-variant={variant}
        {...props}
      >
        <div className="pm-pagination-layout">
          {onPageSizeChange && (
            <div className="pm-pagination-page-size">
              <span className="pm-pagination-page-size-label">
                {t("table.rowsPerPage")}
              </span>
              <Select
                value={String(safePageSize)}
                onValueChange={(value) => {
                  const nextSize = Number(value);
                  if (sizes.includes(nextSize) && nextSize !== safePageSize)
                    onPageSizeChange(nextSize);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="pm-pagination-page-size-trigger"
                  aria-label={t("table.rowsPerPage")}
                />
                <SelectContent
                  side="top"
                  className="pm-pagination-page-size-content"
                >
                  {sizes.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {renderStatus && (
            <span className="pm-pagination-status" aria-live="polite">
              {pageStatus}
            </span>
          )}
          <ul className="pm-pagination-content">
            {showFirstLast && (
              <li className="pm-pagination-item">
                <button
                  type="button"
                  className="pm-pagination-link pm-pagination-first"
                  aria-label={t("pagination.first")}
                  disabled={!canPrevious}
                  onClick={() => handlePageChange(1)}
                >
                  <Icons.ChevronsLeft aria-hidden="true" />
                </button>
              </li>
            )}
            <li className="pm-pagination-item">
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={!canPrevious}
                aria-label={t("pagination.previousPage")}
                className="pm-pagination-link pm-pagination-prev"
                data-size="md"
              >
                <Icons.ChevronLeft aria-hidden="true" />
                <span>{t("actions.previous")}</span>
              </button>
            </li>

            {renderNumbers && renderPageItems()}

            <li className="pm-pagination-item">
              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={!canNext}
                aria-label={t("pagination.nextPage")}
                className="pm-pagination-link pm-pagination-next"
                data-size="md"
              >
                <span>{t("actions.next")}</span>
                <Icons.ChevronRight aria-hidden="true" />
              </button>
            </li>
            {showFirstLast && (
              <li className="pm-pagination-item">
                <button
                  type="button"
                  className="pm-pagination-link pm-pagination-last"
                  aria-label={t("pagination.last")}
                  disabled={!known || !canNext}
                  onClick={() => handlePageChange(pageCount)}
                >
                  <Icons.ChevronsRight aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        </div>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";

export default Pagination;
