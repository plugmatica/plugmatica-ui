/** Shared, controlled 1-based pagination arithmetic. @internal */
export function normalizePagination(
  total: number,
  page: number,
  pageSize: number,
  explicitPageCount?: number,
) {
  const safePageSize = Math.max(
    1,
    Math.min(
      Number.MAX_SAFE_INTEGER,
      Math.trunc(Number.isFinite(pageSize) ? pageSize : 10),
    ),
  );
  const safeTotal = Math.max(0, Number.isFinite(total) ? total : 0);
  const known = explicitPageCount !== -1;
  const pageCount = !known
    ? -1
    : Math.min(
        Number.MAX_SAFE_INTEGER,
        explicitPageCount != null && Number.isFinite(explicitPageCount)
          ? Math.max(0, Math.trunc(explicitPageCount))
          : Math.ceil(safeTotal / safePageSize),
      );
  const requestedPage = Math.min(
    Number.MAX_SAFE_INTEGER,
    Math.max(1, Math.trunc(Number.isFinite(page) ? page : 1)),
  );
  const safePage = known ? Math.min(requestedPage, pageCount) : requestedPage;
  return {
    safePageSize,
    pageCount,
    safePage,
    known,
    canPrevious: safePage > 1,
    canNext: known ? safePage < pageCount : safePage < Number.MAX_SAFE_INTEGER,
  };
}

/** Include valid nonstandard current sizes without duplicating choices. @internal */
export function resolvePageSizeOptions(
  current: number,
  options: readonly number[] = [10, 20, 30, 40, 50],
): number[] {
  return [
    ...new Set(
      [...options, current].filter(
        (size) => Number.isSafeInteger(size) && size > 0,
      ),
    ),
  ].sort((a, b) => a - b);
}
