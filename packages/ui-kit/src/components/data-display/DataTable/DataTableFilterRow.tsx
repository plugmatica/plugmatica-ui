import * as React from "react";
import { type HeaderGroup } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { useUiI18n } from "../../../i18n";
import { Input } from "../../ui/input/index";
import { isDataTableUtilityColumn } from "./columnCapabilities";
import {
  getDataTableFilterRowText,
  updateDataTableFilterRowValue,
} from "./filtering";

interface DataTableFilterRowProps<TData> {
  headerGroup: HeaderGroup<TData>;
}

export function DataTableFilterRow<TData>({
  headerGroup,
}: DataTableFilterRowProps<TData>) {
  const { t } = useUiI18n();

  return (
    <tr className="pm-datatable-filter-row">
      {headerGroup.headers.map((header) => {
        const canFilter =
          !isDataTableUtilityColumn(header.column) &&
          header.column.getCanFilter();

        return (
          <th
            key={header.id}
            data-column-id={header.column.id}
            className="pm-datatable-filter-row-cell"
            style={{
              gridColumn:
                header.colSpan > 1 ? `span ${header.colSpan}` : undefined,
            }}
          >
            {canFilter ? (
              <Input
                placeholder={t("table.filterColumn", {
                  column:
                    typeof header.column.columnDef.header === "string"
                      ? header.column.columnDef.header
                      : header.column.id,
                })}
                value={getDataTableFilterRowText(
                  header.column.getFilterValue(),
                )}
                aria-label={t("table.filterColumn", {
                  column:
                    typeof header.column.columnDef.header === "string"
                      ? header.column.columnDef.header
                      : header.column.id,
                })}
                onChange={(event) => {
                  const text = event.target.value;
                  header.column.setFilterValue((previous: unknown) =>
                    updateDataTableFilterRowValue(previous, text),
                  );
                }}
                size="sm"
                prefix={<Search className="h-3 w-3" />}
                className="pm-datatable-filter-row-input"
                wrapperClassName="w-full"
              />
            ) : null}
          </th>
        );
      })}
    </tr>
  );
}
