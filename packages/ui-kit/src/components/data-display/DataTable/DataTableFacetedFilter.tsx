import { type Column } from "@tanstack/react-table";
import { Check, ChevronDown, PlusCircle, Search } from "lucide-react";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../overlay/popover/index";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Input } from "../../ui/input";
import { Spinner } from "../../ui/spinner";
import { Separator } from "../../ui/separator/index";

/** Option used by a standard faceted DataTable filter. @public */
export interface DataTableFacetedFilterOption {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}

/**
 * Declarative faceted filter available to DataTable.
 *
 * `quick` promotes the filter into the primary control row. DataTable renders
 * at most three quick filters; every configured filter remains available from
 * the dedicated Filters sheet.
 *
 * @public
 */
export interface DataTableFacetedFilterSearch {
  /** Controlled search value. */
  value: string;
  /** Called when the user changes the facet search text. */
  onValueChange(value: string): void;
  /** Search input placeholder. */
  placeholder?: string;
  /** Minimum non-whitespace characters required before remote options are expected. */
  minSearchLength?: number;
  /** Optional content shown while the search is below `minSearchLength`. */
  minimumSearchContent?: React.ReactNode;
  /** Whether the option source is currently loading. */
  loading?: boolean;
  /** Optional empty-state content for remote/dynamic result sets. */
  emptyContent?: React.ReactNode;
}

export interface DataTableFacetedFilterDefinition {
  columnId: string;
  title: string;
  /** Optional icon describing the filter dimension itself. */
  icon?: React.ComponentType<{ className?: string }>;
  options: readonly DataTableFacetedFilterOption[];
  /** Optional controlled search for large or remotely loaded facets. */
  search?: DataTableFacetedFilterSearch;
  /** Selection behavior for this facet. Defaults to multiple. */
  selectionMode?: "single" | "multiple";
  quick?: boolean;
}

interface DataTableFacetedFilterProps<TData, TValue> {
  column?: Column<TData, TValue>;
  title?: string;
  icon?: React.ComponentType<{ className?: string }>;
  options: readonly DataTableFacetedFilterOption[];
  search?: DataTableFacetedFilterSearch;
  /** Selection behavior for this facet. Defaults to multiple. */
  selectionMode?: "single" | "multiple";
  /**
   * `quick` renders a compact top-row selector. `panel` renders a full-width
   * row suitable for the dedicated Filters sheet.
   * @defaultValue "quick"
   */
  presentation?: "quick" | "panel";
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  icon: FilterIcon,
  options,
  search,
  selectionMode = "multiple",
  presentation = "quick",
}: DataTableFacetedFilterProps<TData, TValue>) {
  const { t } = useUiI18n();
  const rawFilterValue = column?.getFilterValue();
  const facets = React.useMemo(() => {
    if (Array.isArray(rawFilterValue)) {
      return rawFilterValue.map((value) => String(value));
    }
    if (
      typeof rawFilterValue === "string" ||
      typeof rawFilterValue === "number" ||
      typeof rawFilterValue === "boolean"
    ) {
      return [String(rawFilterValue)];
    }
    return [] as string[];
  }, [rawFilterValue]);
  const selectedValues = new Set(facets);
  const optionCacheRef = React.useRef(
    new Map<string, DataTableFacetedFilterOption>(),
  );
  for (const option of options)
    optionCacheRef.current.set(option.value, option);
  const selectedOptions = [...selectedValues]
    .map((value) => optionCacheRef.current.get(value))
    .filter((option): option is DataTableFacetedFilterOption =>
      Boolean(option),
    );
  const selectedOption =
    selectedValues.size === 1 ? selectedOptions[0] : undefined;
  const SelectedIcon = selectedOption?.icon;
  const TriggerIcon = SelectedIcon ?? FilterIcon;
  const selectedValue =
    selectedValues.size === 1 ? Array.from(selectedValues)[0] : undefined;
  const summary =
    selectedValues.size === 0
      ? t("table.all")
      : selectedValues.size === 1
        ? (selectedOption?.label ??
          selectedValue ??
          t("table.selectedCount", { count: 1 }))
        : t("table.selectedCount", { count: selectedValues.size });
  const isPanel = presentation === "panel";
  const normalizedMinSearchLength = Math.max(
    0,
    Math.floor(search?.minSearchLength ?? 0),
  );
  const belowMinimumSearchLength = Boolean(
    search &&
      normalizedMinSearchLength > 0 &&
      search.value.trim().length < normalizedMinSearchLength,
  );
  const visibleOptions = belowMinimumSearchLength
    ? options.filter((option) => selectedValues.has(option.value))
    : options;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <ButtonPrimitive
          variant={isPanel ? "text" : "outlined"}
          size="sm"
          justify={isPanel ? "start" : "center"}
          className={
            isPanel
              ? "pm-datatable-faceted-filter-panel-trigger"
              : "pm-datatable-faceted-filter-trigger"
          }
          leading={
            isPanel ? (
              TriggerIcon ? (
                <TriggerIcon className="h-4 w-4" />
              ) : undefined
            ) : TriggerIcon ? (
              <TriggerIcon className="h-4 w-4" />
            ) : (
              <PlusCircle className="h-4 w-4" />
            )
          }
          trailing={<ChevronDown className="h-4 w-4" aria-hidden="true" />}
          data-filtered={selectedValues.size > 0 ? "true" : undefined}
          aria-label={title ? `${title}: ${summary}` : summary}
        >
          <span
            className={
              isPanel
                ? "pm-datatable-faceted-filter-panel-trigger-content"
                : "pm-datatable-faceted-filter-trigger-content"
            }
          >
            {title ? (
              <span
                className={
                  isPanel
                    ? "pm-datatable-faceted-filter-panel-title"
                    : "pm-datatable-faceted-filter-title"
                }
              >
                {title}
                {isPanel ? null : ":"}
              </span>
            ) : null}
            <span
              className={
                isPanel
                  ? "pm-datatable-faceted-filter-panel-summary"
                  : "pm-datatable-faceted-filter-summary"
              }
              title={summary}
            >
              {summary}
            </span>
          </span>
        </ButtonPrimitive>
      </PopoverTrigger>
      <PopoverContent
        className="pm-datatable-faceted-filter-content"
        align={isPanel ? "end" : "start"}
      >
        <div className="pm-datatable-faceted-filter-container">
          <div className="pm-datatable-faceted-filter-header">
            {title ?? t("labels.filters")}
          </div>
          <Separator className="my-1" />
          {search ? (
            <div className="pm-datatable-faceted-filter-search">
              <Input
                size="sm"
                value={search.value}
                onChange={(event) => search.onValueChange(event.target.value)}
                placeholder={
                  search.placeholder ??
                  t("table.searchOptions", {
                    title: title ?? t("labels.filters"),
                  })
                }
                prefix={
                  search.loading ? (
                    <Spinner size="sm" />
                  ) : (
                    <Search className="h-4 w-4" aria-hidden="true" />
                  )
                }
                aria-label={
                  search.placeholder ??
                  t("table.searchOptions", {
                    title: title ?? t("labels.filters"),
                  })
                }
              />
            </div>
          ) : null}
          <div className="pm-datatable-faceted-filter-list">
            {belowMinimumSearchLength && search ? (
              <div className="pm-datatable-faceted-filter-empty">
                {search.minimumSearchContent ??
                  t("select.minimumSearchCharacters", {
                    count: normalizedMinSearchLength,
                  })}
              </div>
            ) : visibleOptions.length === 0 && search ? (
              <div className="pm-datatable-faceted-filter-empty">
                {search.loading
                  ? null
                  : (search.emptyContent ?? t("command.empty"))}
              </div>
            ) : null}
            {visibleOptions.map((option) => {
              const isSelected = selectedValues.has(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  className="pm-datatable-faceted-filter-item"
                  aria-pressed={isSelected}
                  onClick={() => {
                    column?.setFilterValue((previousValue: any) => {
                      const previousValues = Array.isArray(previousValue)
                        ? previousValue.map((value) => String(value))
                        : typeof previousValue === "string" ||
                            typeof previousValue === "number" ||
                            typeof previousValue === "boolean"
                          ? [String(previousValue)]
                          : [];
                      const nextValues = new Set(previousValues);
                      const wasSelected = nextValues.has(option.value);

                      if (selectionMode === "single") {
                        nextValues.clear();
                        if (!wasSelected) nextValues.add(option.value);
                      } else if (wasSelected) {
                        nextValues.delete(option.value);
                      } else {
                        nextValues.add(option.value);
                      }

                      const filterValues = Array.from(nextValues);
                      return filterValues.length ? filterValues : undefined;
                    });
                  }}
                >
                  <span
                    className="pm-datatable-faceted-filter-check"
                    data-selected={isSelected || undefined}
                    aria-hidden="true"
                  >
                    {isSelected ? <Check className="h-3 w-3" /> : null}
                  </span>
                  {option.icon && (
                    <option.icon className="pm-datatable-faceted-filter-item-icon" />
                  )}
                  <span className="pm-datatable-faceted-filter-item-label">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedValues.size > 0 && (
            <>
              <Separator className="my-1" />
              <ButtonPrimitive
                variant="text"
                size="sm"
                className="pm-datatable-faceted-filter-clear"
                onClick={() => column?.setFilterValue(undefined)}
              >
                {t("actions.clearFilters")}
              </ButtonPrimitive>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
