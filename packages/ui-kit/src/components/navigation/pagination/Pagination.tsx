import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Icons } from "../../ui/icons/index";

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
      className,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const safePageSize = Math.max(
      1,
      Math.trunc(Number.isFinite(pageSize) ? pageSize : 10),
    );
    const safeTotal = Math.max(0, Number.isFinite(total) ? total : 0);
    const pageCount = Math.ceil(safeTotal / safePageSize);

    if (pageCount === 0 || (hideOnSinglePage && pageCount <= 1)) {
      return null;
    }
    const requestedPage = Math.trunc(Number.isFinite(page) ? page : 1);
    const safePage = Math.min(Math.max(1, requestedPage), pageCount);

    const handlePageChange = (nextPage: number) => {
      if (nextPage >= 1 && nextPage <= pageCount && nextPage !== safePage) {
        onPageChange?.(nextPage);
      }
    };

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
        {...props}
      >
        <ul className="pm-pagination-content">
          <li className="pm-pagination-item">
            <button
              type="button"
              onClick={() => handlePageChange(safePage - 1)}
              disabled={safePage <= 1}
              aria-label={t("pagination.previousPage")}
              className="pm-pagination-link pm-pagination-prev"
              data-size="md"
            >
              <Icons.ChevronLeft aria-hidden="true" />
              <span>{t("actions.previous")}</span>
            </button>
          </li>

          {renderPageItems()}

          <li className="pm-pagination-item">
            <button
              type="button"
              onClick={() => handlePageChange(safePage + 1)}
              disabled={safePage >= pageCount}
              aria-label={t("pagination.nextPage")}
              className="pm-pagination-link pm-pagination-next"
              data-size="md"
            >
              <span>{t("actions.next")}</span>
              <Icons.ChevronRight aria-hidden="true" />
            </button>
          </li>
        </ul>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";

export default Pagination;
