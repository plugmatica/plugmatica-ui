import * as React from "react";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Icons } from "../../ui/icons/index";
import type { DataTableViewMode } from "./DataTable";

export function DataTableViewModeToggle({
  value,
  onValueChange,
}: {
  value: DataTableViewMode;
  onValueChange: (value: DataTableViewMode) => void;
}) {
  const { t } = useUiI18n();

  return (
    <div
      className="pm-datatable-view-mode"
      role="group"
      aria-label={t("labels.viewMode")}
    >
      <ButtonPrimitive
        variant="outlined"
        size="sm"
        leading={<Icons.LayoutGrid aria-hidden="true" />}
        className="pm-datatable-view-mode-button"
        aria-label={t("labels.gridView")}
        aria-pressed={value === "grid"}
        data-state={value === "grid" ? "on" : "off"}
        onClick={() => onValueChange("grid")}
      />
      <ButtonPrimitive
        variant="outlined"
        size="sm"
        leading={<Icons.List aria-hidden="true" />}
        className="pm-datatable-view-mode-button"
        aria-label={t("labels.listView")}
        aria-pressed={value === "table"}
        data-state={value === "table" ? "on" : "off"}
        onClick={() => onValueChange("table")}
      />
    </div>
  );
}
