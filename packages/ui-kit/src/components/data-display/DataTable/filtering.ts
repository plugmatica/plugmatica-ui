import type { Row } from "@tanstack/react-table";

export type AdvancedFilterValue = {
  value?: unknown;
  operator?: string;
};

/**
 * Exact-value matching for DataTable faceted filters.
 *
 * Facets always store selected option values as an array, even in single-select
 * mode. Keeping this predicate owned by DataTable prevents a column's unrelated
 * custom/advanced filter function from receiving the wrong value shape.
 */
export function facetedFilterFn<TData>(
  row: Row<TData>,
  id: string,
  filterValue: unknown,
): boolean {
  if (filterValue == null) return true;

  const selectedValues = Array.isArray(filterValue)
    ? filterValue
    : [filterValue];
  if (selectedValues.length === 0) return true;

  const rowValue = row.getValue(id);
  return selectedValues.some(
    (selected) =>
      Object.is(rowValue, selected) || String(rowValue) === String(selected),
  );
}

/**
 * Operator-based filtering shared by DataTable and advanced filter controls.
 */
export function advancedFilterFn<TData>(
  row: Row<TData>,
  id: string,
  filterValue:
    | AdvancedFilterValue
    | string
    | number
    | boolean
    | null
    | undefined,
): boolean {
  const normalizedFilter =
    filterValue != null &&
    typeof filterValue === "object" &&
    !Array.isArray(filterValue)
      ? filterValue
      : { value: filterValue, operator: "contains" };
  const { value, operator } = normalizedFilter;
  if (value === undefined || value === null || value === "") return true;

  const rowValue = row.getValue(id);
  const stringRowValue = rowValue == null ? "" : String(rowValue).toLowerCase();
  const stringFilterValue = String(value).toLowerCase();
  const rowNumber =
    rowValue == null || rowValue === "" ? NaN : Number(rowValue);
  const filterNumber =
    typeof value === "string" && !value.trim() ? NaN : Number(value);

  switch (operator) {
    case "contains":
      return stringRowValue.includes(stringFilterValue);
    case "equals":
      return stringRowValue === stringFilterValue;
    case "startsWith":
      return stringRowValue.startsWith(stringFilterValue);
    case "endsWith":
      return stringRowValue.endsWith(stringFilterValue);
    case "gt":
      return (
        Number.isFinite(rowNumber) &&
        Number.isFinite(filterNumber) &&
        rowNumber > filterNumber
      );
    case "lt":
      return (
        Number.isFinite(rowNumber) &&
        Number.isFinite(filterNumber) &&
        rowNumber < filterNumber
      );
    default:
      return true;
  }
}

/** Present a scalar or advanced-filter draft without leaking [object Object]. */
export function getDataTableFilterRowText(filterValue: unknown): string {
  if (filterValue == null || Array.isArray(filterValue)) return "";
  const value =
    typeof filterValue === "object"
      ? (filterValue as AdvancedFilterValue).value
      : filterValue;
  return value == null ? "" : String(value);
}

/** Preserve an active advanced operator while editing its persistent filter row. */
export function updateDataTableFilterRowValue(
  previous: unknown,
  value: string,
): unknown {
  if (previous && typeof previous === "object" && !Array.isArray(previous)) {
    return value.trim() ? { ...previous, value } : undefined;
  }
  return value || undefined;
}
