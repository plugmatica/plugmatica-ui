/** Pagination presentation helpers. Do not mutate TanStack or server-owned state. @internal */
const STANDARD_PAGE_SIZES = [10, 20, 30, 40, 50] as const;

export function getDataTablePageSizes(current: number): number[] {
  const values: number[] = [...STANDARD_PAGE_SIZES];
  if (Number.isSafeInteger(current) && current > 0 && !values.includes(current)) {
    values.push(current);
    values.sort((a, b) => a - b);
  }
  return values;
}

export function getDataTablePageStatus(
  pageIndex: number,
  pageCount: number,
): { page: number; total: number | string; known: boolean } {
  if (pageCount < 0) {
    // TanStack uses -1 for an unknown remote total. Never report page -1.
    return { page: Math.max(0, pageIndex) + 1, total: "?", known: false };
  }
  if (pageCount === 0) return { page: 0, total: 0, known: true };
  return { page: Math.min(Math.max(0, pageIndex) + 1, pageCount), total: pageCount, known: true };
}
