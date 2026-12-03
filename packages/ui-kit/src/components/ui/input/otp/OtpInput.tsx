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
  const slotCount = Number.isFinite(length)
    ? Math.max(1, Math.floor(length))
    : 6;
  const current = String(otp ?? "").slice(0, slotCount);
  const chars = Array.from({ length: slotCount }, (_, i) => current[i] ?? "");

  const refs = React.useRef<Array<HTMLInputElement | null>>([]);

  const emit = (next: string) => {
    const normalized = next.slice(0, slotCount);
    if (normalized !== current) setOtp(normalized);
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

  const focusIndex = (target: number, select = true) => {
    const index = Math.min(Math.max(target, 0), slotCount - 1);
    const element = refs.current[index];
    if (!element) return;

    element.focus();
    // No deferred selection can target an old cell after another key press.
    if (element.ownerDocument.activeElement !== element) return;
    if (select) element.select();
    else element.setSelectionRange(element.value.length, element.value.length);
  };

  const insert = (index: number, raw: string) => {
    const start = Math.min(index, current.length);
    emit(current.slice(0, start) + raw + current.slice(start + raw.length));
    focusIndex(start + raw.length);
  };

  const handleInput = (index: number, e: React.FormEvent<HTMLInputElement>) => {
    if (disabled || (e.nativeEvent as InputEvent).isComposing) return;
    const input = e.currentTarget;
    const nativeValue = input.value;
    const raw = normalize(nativeValue);
    // Restore the controlled snapshot even if the parent rejects the edit.
    input.value = chars[index];
    if (raw) insert(index, raw);
    else if (!nativeValue) setAt(index, "");
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (disabled) return;
    const key = e.key;
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (key.length === 1 && normalize(key) === key) {
      e.preventDefault();
      insert(index, key);
      return;
    }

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
    if (disabled) return;
    const raw = normalize(e.clipboardData.getData("text"));
    if (!raw) return;

    e.preventDefault();

    insert(index, raw);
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
      {name ? (
        <input type="hidden" name={name} value={current} disabled={disabled} />
      ) : null}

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
          // Accept full-code autofill, not just individual keystrokes.
          maxLength={slotCount}
          pattern={alphanumeric ? "[0-9a-zA-Z]*" : "[0-9]*"}
          autoComplete={i === 0 ? autoComplete : "off"}
          aria-label={t(alphanumeric ? "otp.character" : "otp.digit", {
            label: effectiveAriaLabel,
            position: i + 1,
            count: slotCount,
          })}
          onFocus={() => handleFocus(i)}
          onClick={() => refs.current[i]?.select()}
          onInput={(e) => handleInput(i, e)}
          onCompositionEnd={(e) => handleInput(i, e)}
          onChange={(e) => {
            // Native input events already handled above, even unchanged digits.
            if (e.nativeEvent.type !== "input") handleInput(i, e);
          }}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
        />
      ))}
    </div>
  );
};
