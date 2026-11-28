import * as React from "react";
import { useControllableState } from "../../../../foundations/hooks";
import { cn } from "../../../../foundations/lib/cn";
import { resolveElementDirection } from "../../../../foundations/lib/resolveDirection";
import { useUiI18n } from "../../../../i18n";
import { Input } from "../Input";

export interface OtpInputProps {
  /** Controlled one-time-password value. */
  value?: string;
  /** Initial one-time-password value used when the OTP input is uncontrolled. */
  defaultValue?: string;
  /** Called when the one-time-password value changes. */
  onValueChange?: (value: string) => void;

  /** Number of OTP characters rendered by the input. */
  length?: number;
  /** Disables interaction with the OTP input when true. */
  disabled?: boolean;
  /** Virtual-keyboard input mode forwarded to each OTP input cell. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];

  /**
   * If true, allows letters too (otherwise digits only).
   */
  alphanumeric?: boolean;

  /** Additional CSS class names applied to the OTP input root. */
  className?: string;

  /**
   * Standard input props applied to each box.
   */
  autoComplete?: string;
  /** Form field name submitted with the OTP value. */
  name?: string;
  /** Accessible label announced for the control. */
  "aria-label"?: string;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  defaultValue,
  onValueChange,
  length = 6,
  disabled,
  inputMode = "numeric",
  alphanumeric = false,
  className,
  autoComplete = "one-time-code",
  name,
  "aria-label": ariaLabel,
}) => {
  const { t } = useUiI18n();
  const effectiveAriaLabel = ariaLabel ?? t("otp.label");
  const [otp, setOtp] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: defaultValue !== undefined ? String(defaultValue) : "",
    onChange: onValueChange,
  });

  // Invalid consumer lengths must not reach Array.from or focus an absent cell.
  const slotCount = Number.isFinite(length) ? Math.max(1, Math.floor(length)) : 6;
  const current = String(otp ?? "").slice(0, slotCount);
  const chars = Array.from({ length: slotCount }, (_, i) => current[i] ?? "");

  const refs = React.useRef<Array<HTMLInputElement | null>>([]);

  const emit = (next: string) => {
    setOtp(next.slice(0, slotCount));
  };

  const normalize = (raw: string) => {
    const trimmed = raw.replace(/\s+/g, "");
    if (alphanumeric) return trimmed.replace(/[^0-9a-zA-Z]/g, "");
    return trimmed.replace(/[^\d]/g, "");
  };

  const setAt = (index: number, ch: string) => {
    const next = chars.slice();
    next[index] = ch;
    emit(next.join(""));
  };

  const firstEmptyIndex = () => {
    const index = chars.findIndex((character) => !character);
    return index === -1 ? slotCount - 1 : index;
  };

  const focusIndex = (target: number, select = true) => {
    const index = Math.min(Math.max(target, 0), slotCount - 1);
    const element = refs.current[index];
    if (!element) return;

    element.focus();
    requestAnimationFrame(() => {
      const input = refs.current[index];
      if (!input) return;
      try {
        if (select) input.select();
        else input.setSelectionRange(input.value.length, input.value.length);
      } catch {
        // Some input methods do not support selection ranges.
      }
    });
  };

  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const raw = normalize(e.target.value);

    // Each box is a view of one contiguous code. When a user edits an empty
    // slot beyond the first gap, fill the gap instead of shifting the code.
    const editIndex = raw && !chars[index] && index > firstEmptyIndex()
      ? firstEmptyIndex()
      : index;

    // Browser autofill can insert an entire code into a single box.
    if (raw.length > 1) {
      const next = chars.slice();
      for (let j = 0; j < raw.length; j++) {
        const pos = editIndex + j;
        if (pos >= slotCount) break;
        next[pos] = raw[j];
      }
      emit(next.join(""));
      focusIndex(Math.min(editIndex + raw.length, slotCount - 1));
      return;
    }

    setAt(editIndex, raw.slice(0, 1));
    if (raw) focusIndex(Math.min(editIndex + 1, slotCount - 1));
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    const key = e.key;

    if (key === "ArrowLeft" || key === "ArrowRight") {
      e.preventDefault();
      // The cells follow writing direction; physical arrow keys must as well.
      const rtl = resolveElementDirection(e.currentTarget) === "rtl";
      const step = key === "ArrowLeft" ? -1 : 1;
      focusIndex(index + (rtl ? -step : step));
      return;
    }

    if (key === "ArrowUp" || key === "ArrowDown") {
      e.preventDefault();
      return;
    }

    if (key === "Backspace") {
      if (chars[index]) {
        e.preventDefault();
        setAt(index, "");
        // keep focus on the same box and select it
        focusIndex(index);
        return;
      }
      if (index > 0) {
        e.preventDefault();
        setAt(index - 1, "");
        focusIndex(index - 1);
      }
      return;
    }
  };

  const handlePaste = (
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    const raw = normalize(e.clipboardData.getData("text"));
    if (!raw) return;

    e.preventDefault();

    const next = chars.slice();
    const start = !chars[index] && index > firstEmptyIndex()
      ? firstEmptyIndex()
      : index;
    for (let j = 0; j < raw.length; j++) {
      const pos = start + j;
      if (pos >= slotCount) break;
      next[pos] = raw[j];
    }

    emit(next.join(""));
    focusIndex(Math.min(start + raw.length, slotCount - 1));
  };

  const handleFocus = (index: number) => {
    // Never call focus() on a different cell from onFocus: doing so traps Tab
    // on the first empty cell and prevents reaching later fields/controls.
    refs.current[index]?.select();
  };

  return (
    <div
      className={cn("pm-otp", disabled && "is-disabled", className)}
      role="group"
      aria-label={effectiveAriaLabel}
    >
      {name ? <input type="hidden" name={name} value={current} /> : null}

      {chars.map((ch, i) => (
        <Input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="pm-otp-box"
          value={ch}
          disabled={disabled}
          type="text"
          inputMode={alphanumeric ? "text" : inputMode}
          maxLength={1}
          pattern={alphanumeric ? "[0-9a-zA-Z]*" : "[0-9]*"}
          autoComplete={i === 0 ? autoComplete : "off"}
          aria-label={t(alphanumeric ? "otp.character" : "otp.digit", {
            label: effectiveAriaLabel,
            position: i + 1,
            count: slotCount,
          })}
          onFocus={() => handleFocus(i)}
          onClick={() => refs.current[i]?.select()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
        />
      ))}
    </div>
  );
};
