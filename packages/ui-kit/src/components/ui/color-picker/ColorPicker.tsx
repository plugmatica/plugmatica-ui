import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";
import { Input } from "../input";

export interface ColorPreset {
  value: string;
  /** Human-readable accessible name for this swatch. */
  label: string;
}

export interface ColorPickerProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "defaultValue" | "onChange"
  > {
  /** Controlled selected color. */
  value?: string;
  /** Initial selected color used when the color picker is uncontrolled. */
  defaultValue?: string;
  /** Called when the selected color changes. */
  onValueChange?: (value: string) => void;
  /** Disables interaction with the color picker when true. */
  disabled?: boolean;
  /** Preset color swatches offered by the color picker. */
  presets?: readonly ColorPreset[];
}

const DEFAULT_PRESET_VALUES = [
  "#000000",
  "#434343",
  "#666666",
  "#999999",
  "#b7b7b7",
  "#cccccc",
  "#d9d9d9",
  "#efefef",
  "#f3f3f3",
  "#ffffff",
  "#980000",
  "#ff0000",
  "#ff9900",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#4a86e8",
  "#0000ff",
  "#9900ff",
  "#ff00ff",
  "#e6b8af",
  "#f4cccc",
  "#fce5cd",
  "#fff2cc",
  "#d9ead3",
  "#d0e0e3",
  "#c9daf8",
  "#cfe2f3",
  "#d9d2e9",
  "#ead1dc",
  "#dd7e6b",
  "#ea9999",
  "#f9cb9c",
  "#ffe599",
  "#b6d7a8",
  "#a2c4c9",
  "#a4c2f4",
  "#9fc5e8",
  "#b4a7d6",
  "#d5a6bd",
  "#cc4125",
  "#e06666",
  "#f6b26b",
  "#ffd966",
  "#93c47d",
  "#76a5af",
  "#6d9eeb",
  "#6fa8dc",
  "#8e7cc3",
  "#c27ba0",
  "#a61c00",
  "#cc0000",
  "#e69138",
  "#f1c232",
  "#6aa84f",
  "#45818e",
  "#3c78d8",
  "#3d85c6",
  "#674ea7",
  "#a64d79",
  "#85200c",
  "#990000",
  "#b45f06",
  "#bf9000",
  "#38761d",
  "#134f5c",
  "#1155cc",
  "#0b5394",
  "#351c75",
  "#741b47",
  "#5b0f00",
  "#660000",
  "#783f04",
  "#7f6000",
  "#274e13",
  "#0c343d",
  "#1c4587",
  "#073763",
  "#20124d",
  "#4c1130",
] as const;

const DEFAULT_PRESETS: readonly ColorPreset[] = DEFAULT_PRESET_VALUES.map(
  (value) => ({ value, label: value }),
);

const isCompleteHex = (value: string | undefined): value is string =>
  Boolean(value && /^#[0-9A-F]{6}$/i.test(value));

export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = "#000000",
      onValueChange,
      disabled = false,
      presets = DEFAULT_PRESETS,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const [color = "#000000", setColor] = useControllableState({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    const [open, setOpen] = React.useState(false);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    // PopoverContent is portalled to the body: preserve the trigger's actual
    // direction for keyboard navigation and label/input ordering in RTL hosts.
    const [popupDirection, setPopupDirection] = React.useState<"ltr" | "rtl">(
      "ltr",
    );
    React.useEffect(() => {
      if (disabled) setOpen(false);
    }, [disabled]);

    const handlePresetKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>,
    ) => {
      const keys = [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ];
      if (!keys.includes(event.key)) return;
      const swatches = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          "button.pm-color-picker-preset:not(:disabled)",
        ),
      );
      const focused = swatches.indexOf(event.target as HTMLButtonElement);
      if (focused < 0) return;
      const columns = Math.max(
        1,
        window
          .getComputedStyle(event.currentTarget)
          .gridTemplateColumns.split(" ").length,
      );
      const horizontal = popupDirection === "rtl" ? -1 : 1;
      const delta =
        event.key === "ArrowRight"
          ? horizontal
          : event.key === "ArrowLeft"
            ? -horizontal
            : event.key === "ArrowDown"
              ? columns
              : -columns;
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? swatches.length - 1
            : Math.max(0, Math.min(swatches.length - 1, focused + delta));
      event.preventDefault();
      swatches[next]?.focus();
    };

    const handleHexChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (/^#[0-9A-F]{0,6}$/i.test(next)) setColor(next);
    };

    return (
      <div ref={ref} className={cn("pm-color-picker", className)} {...props}>
        <Popover
          open={open}
          onOpenChange={(nextOpen) => {
            if (disabled) return;
            if (nextOpen && triggerRef.current) {
              setPopupDirection(
                window.getComputedStyle(triggerRef.current).direction === "rtl"
                  ? "rtl"
                  : "ltr",
              );
            }
            setOpen(nextOpen);
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              className="pm-color-picker-trigger"
              disabled={disabled}
              aria-label={t("color.chooseCurrent", { color })}
            >
              <div
                className="pm-color-picker-swatch"
                style={{
                  backgroundColor: isCompleteHex(color) ? color : "transparent",
                }}
                aria-hidden="true"
              />
              <span className="pm-color-picker-value">{color}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="pm-color-picker-content"
            dir={popupDirection}
          >
            <div
              className="pm-color-picker-grid"
              role="group"
              aria-label={t("color.presets")}
              onKeyDown={handlePresetKeyDown}
            >
              {presets.map((preset) => (
                <button
                  key={`${preset.value}-${preset.label}`}
                  type="button"
                  className="pm-color-picker-preset"
                  style={{ backgroundColor: preset.value }}
                  onClick={() => setColor(preset.value)}
                  aria-label={preset.label}
                  aria-pressed={
                    color.toLowerCase() === preset.value.toLowerCase()
                  }
                  title={preset.label}
                  disabled={disabled}
                />
              ))}
            </div>
            <div className="pm-color-picker-custom-row">
              <Input
                value={color}
                onChange={handleHexChange}
                placeholder="#000000"
                className="pm-color-picker-hex-input"
                aria-label={t("color.hex")}
                disabled={disabled}
              />
              <input
                type="color"
                aria-label={t("color.custom")}
                value={isCompleteHex(color) ? color : "#000000"}
                onChange={(event) => setColor(event.target.value)}
                className="pm-color-picker-native-input"
                disabled={disabled}
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);

ColorPicker.displayName = "ColorPicker";
