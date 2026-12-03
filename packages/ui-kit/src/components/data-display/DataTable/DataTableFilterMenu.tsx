import type { Column } from "@tanstack/react-table";
import { ChevronRight, Filter } from "lucide-react";
import * as React from "react";
import { useUiI18n } from "../../../i18n";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../overlay/popover/index";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Input } from "../../ui/input/index";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select/index";
import { Separator } from "../../ui/separator/index";
import type { AdvancedFilterValue } from "./filtering";
import { getDataTableColumnMeta } from "./columnCapabilities";

interface DataTableFilterMenuProps<TData, TValue> {
  column: Column<TData, TValue>;
  /**
   * `header` renders the compact icon control in a column header. `panel`
   * renders a full-width filter row for the dedicated Filters sheet.
   * @defaultValue "header"
   */
  presentation?: "header" | "panel";
}

const operators = [
  "contains",
  "equals",
  "startsWith",
  "endsWith",
  "gt",
  "lt",
] as const;

export function DataTableFilterMenu<TData, TValue>({
  column,
  presentation = "header",
}: DataTableFilterMenuProps<TData, TValue>) {
  const { t } = useUiI18n();
  const configuredLabel = getDataTableColumnMeta(column)?.label;
  const columnLabel =
    typeof configuredLabel === "string" && configuredLabel.trim()
      ? configuredLabel.trim()
      : typeof column.columnDef.header === "string"
        ? column.columnDef.header
        : column.id;
  const rawFilter = column.getFilterValue();
  const currentFilter =
    rawFilter && typeof rawFilter === "object" && !Array.isArray(rawFilter)
      ? (rawFilter as AdvancedFilterValue)
      : undefined;
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(
    currentFilter?.value == null ? "" : String(currentFilter.value),
  );
  const [operator, setOperator] = React.useState(
    currentFilter?.operator ?? "contains",
  );
  const isFiltered = column.getIsFiltered();
  const isPanel = presentation === "panel";

  const operatorLabel = (operator: string | undefined) => {
    switch (operator) {
      case "equals":
        return t("table.operator.equals");
      case "startsWith":
        return t("table.operator.startsWith");
      case "endsWith":
        return t("table.operator.endsWith");
      case "gt":
        return t("table.operator.greaterThan");
      case "lt":
        return t("table.operator.lessThan");
      case "contains":
      default:
        return t("table.operator.contains");
    }
  };

  // Refresh the edit draft when opening; rerenders while typing must not
  // discard an unsaved draft just because the owner creates a new filter object.
  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      const latest = column.getFilterValue();
      const advanced =
        latest && typeof latest === "object" && !Array.isArray(latest)
          ? (latest as AdvancedFilterValue)
          : undefined;
      setValue(advanced?.value == null ? "" : String(advanced.value));
      setOperator(advanced?.operator ?? "contains");
    }
    setOpen(nextOpen);
  };

  const applyFilter = () => {
    const trimmed = value.trim();
    column.setFilterValue(trimmed ? { value: trimmed, operator } : undefined);
    setOpen(false);
  };

  const clearFilter = () => {
    setValue("");
    column.setFilterValue(undefined);
    setOpen(false);
  };

  const activeSummary = currentFilter?.value
    ? `${operatorLabel(currentFilter.operator ?? "contains")} ${String(currentFilter.value)}`
    : isFiltered && rawFilter != null
      ? Array.isArray(rawFilter)
        ? t("table.selectedCount", { count: rawFilter.length })
        : String(rawFilter)
      : t("table.all");

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        {isPanel ? (
          <ButtonPrimitive
            variant="text"
            size="sm"
            justify="start"
            className="pm-datatable-filter-menu-panel-trigger"
            onClick={(event) => event.stopPropagation()}
            aria-label={t("table.filterColumn", { column: columnLabel })}
            data-filtered={isFiltered ? "true" : undefined}
            trailing={
              <ChevronRight
                className="pm-datatable-filter-menu-panel-chevron h-4 w-4"
                aria-hidden="true"
              />
            }
          >
            <span className="pm-datatable-filter-menu-panel-trigger-content">
              <span className="pm-datatable-filter-menu-panel-title">
                {columnLabel}
              </span>
              <span
                className="pm-datatable-filter-menu-panel-summary"
                title={activeSummary}
              >
                {activeSummary}
              </span>
            </span>
          </ButtonPrimitive>
        ) : (
          <ButtonPrimitive
            variant="text"
            size="sm"
            className="pm-datatable-filter-menu-trigger"
            onClick={(event) => event.stopPropagation()}
            aria-label={t("table.filterColumn", { column: columnLabel })}
            aria-pressed={isFiltered}
            data-filtered={isFiltered ? "true" : undefined}
            leading={
              <Filter
                className="pm-datatable-filter-menu-trigger-icon"
                aria-hidden="true"
              />
            }
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        className="pm-datatable-filter-menu-content"
        align={isPanel ? "end" : "start"}
      >
        <form
          className="pm-datatable-filter-menu-container"
          onSubmit={(event) => {
            event.preventDefault();
            applyFilter();
          }}
        >
          <div className="pm-datatable-filter-menu-header">
            {t("table.filterColumn", { column: columnLabel })}
          </div>
          <Separator />
          <div className="pm-datatable-filter-menu-section">
            <div className="pm-datatable-filter-menu-item">
              <span className="pm-datatable-filter-menu-label">
                {t("table.operator")}
              </span>
              <Select value={operator} onValueChange={setOperator}>
                <SelectTrigger
                  className="h-8"
                  aria-label={`${columnLabel}: ${t("table.operator")}`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {operators.map((op) => (
                    <SelectItem key={op} value={op}>
                      {operatorLabel(op)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="pm-datatable-filter-menu-item">
              <span className="pm-datatable-filter-menu-label">
                {t("fields.value")}
              </span>
              <Input
                placeholder={t("table.filterValue")}
                aria-label={`${columnLabel}: ${t("fields.value")}`}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className="pm-datatable-filter-menu-input"
              />
            </div>
          </div>
          <div className="pm-datatable-filter-menu-actions">
            <ButtonPrimitive
              type="submit"
              size="sm"
              className="pm-datatable-filter-menu-action"
            >
              {t("table.applyFilter")}
            </ButtonPrimitive>
            <ButtonPrimitive
              type="button"
              variant="outlined"
              size="sm"
              className="pm-datatable-filter-menu-action"
              onClick={clearFilter}
            >
              {t("table.clearFilter")}
            </ButtonPrimitive>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
