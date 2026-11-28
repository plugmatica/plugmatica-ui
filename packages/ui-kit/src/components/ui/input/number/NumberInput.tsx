import { MinusIcon, PlusIcon } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../../foundations/hooks/useControllableState";
import { cn } from "../../../../foundations/lib/cn";
import { useUiI18n } from "../../../../i18n";
import { ButtonPrimitive } from "../../button/Button";
import { Input, type InputProps } from "../Input";

type NativeInputProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "inputMode"
  | "pattern"
  | "startAction"
  | "endAction"
>;

export type NumberInputCommitMode = "change" | "commit";

export interface NumberInputProps extends NativeInputProps {
  /**
   * Controlled numeric value. Use `null` for empty.
   */
  value?: number | null;

  /**
   * Uncontrolled initial numeric value. Use `null` for empty.
   */
  defaultValue?: number | null;

  /**
   * Called when the numeric value changes (depending on `commitMode`).
   * Use `null` for empty.
   */
  onValueChange?: (value: number | null) => void;

  /** Minimum numeric value accepted by the control. */
  min?: number;
  /** Maximum numeric value accepted by the control. */
  max?: number;

  /**
   * Base step amount used by +/- and wheel stepping.
   * @defaultValue 1
   */
  step?: number;

  /**
   * If true, shows +/- controls inside the input.
   * @defaultValue true
   */
  stepper?: boolean;

  /**
   * If true, clamps to min/max when committing.
   * @defaultValue true
   */
  clampOnCommit?: boolean;

  /**
   * Allows an empty field (maps to `null`).
   * @defaultValue true
   */
  allowEmpty?: boolean;

  /**
   * If false, blocks negative numbers.
   * @defaultValue true
   */
  allowNegative?: boolean;

  /**
   * Rounds committed values to this precision.
   *
   * Example: precision={2} -> 1.234 becomes 1.23
   */
  precision?: number;

  /**
   * Controls when `onValueChange` fires:
   * - "commit": only on blur / Enter / step buttons / wheel step
   * - "change": as user types (when parsable)
   *
   * @defaultValue "commit"
   */
  commitMode?: NumberInputCommitMode;

  /**
   * Optional display formatter for committed values.
   *
   * If provided, it is used to render the draft when NOT focused.
   * While focused, the raw user draft is shown to avoid fighting the caret.
   */
  format?: (value: number) => string;

  /**
   * Optional custom parser. Return:
   * - number   => parsed value
   * - null     => empty
   * - undefined => invalid / intermediate
   *
   * If not provided, a default parser is used.
   */
  parse?: (text: string) => number | null | undefined;

  /**
   * Enable mouse wheel to step the value when focused.
   * @defaultValue false
   */
  wheelStep?: boolean;

  /**
   * Wheel step amount. Defaults to `step`.
   */
  wheelStepAmount?: number;
}
/**
 * Numeric input built on top of {@link Input}.
 *
 * Uses `type="text"` + `inputMode="decimal"` for consistent cross-browser behavior.
 * Maintains a draft string so users can type intermediate values (e.g. "-", "1.", ".5").
 */
export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      className,
      value,
      defaultValue,
      onValueChange,
      min,
      max,
      step = 1,
      stepper = true,
      clampOnCommit = true,
      allowEmpty = true,
      allowNegative = true,
      precision,
      commitMode = "commit",
      format,
      parse,
      wheelStep = false,
      wheelStepAmount,
      disabled,
      readOnly,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const [num, setNum] = useControllableState<number | null>({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const inputRef = React.useRef<HTMLInputElement | null>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const isFocusedRef = React.useRef(false);

    // ---------- helpers ----------
    const clamp = React.useCallback(
      (v: number) => {
        let next = v;
        if (min !== undefined) next = Math.max(min, next);
        if (max !== undefined) next = Math.min(max, next);
        return next;
      },
      [min, max],
    );

    const roundToPrecision = React.useCallback(
      (v: number) => {
        if (precision === undefined) return v;

        // Avoid 0.30000000004 by rounding in integer space
        const factor = 10 ** precision;
        return Math.round((v + Number.EPSILON) * factor) / factor;
      },
      [precision],
    );

    const applyCommitRules = React.useCallback(
      (v: number) => {
        let next = v;
        if (!allowNegative) next = Math.max(0, next);
        if (clampOnCommit) next = clamp(next);
        next = roundToPrecision(next);
        if (clampOnCommit) next = clamp(next); // clamp again after rounding if needed
        return next;
      },
      [allowNegative, clampOnCommit, clamp, roundToPrecision],
    );

    const isIntermediate = (s: string) =>
      s === "-" || s === "+" || s === "." || s === "-." || s === "+.";

    const defaultParse = React.useCallback(
      (text: string): number | null | undefined => {
        const t = text.trim();
        if (t === "") return allowEmpty ? null : undefined;
        if (isIntermediate(t)) return undefined;

        // Basic normalization (no locale comma parsing in v1.1)
        const normalized = t.replace(/\s+/g, "");

        // Block negative if not allowed (but still allow typing "-" as intermediate)
        if (!allowNegative && normalized.startsWith("-")) return undefined;

        // Allow leading +/- and decimals
        const n = Number(normalized);
        if (!Number.isFinite(n)) return undefined;

        return n;
      },
      [allowEmpty, allowNegative],
    );

    const parseText = parse ?? defaultParse;

    // ---------- draft ----------
    const initialDraft = React.useMemo(() => {
      if (num === null || num === undefined) return "";
      const committed = applyCommitRules(num);
      return format ? format(committed) : String(committed);
    }, []); // (only used once)

    const [draft, setDraft] = React.useState<string>(initialDraft);

    // Keep draft in sync with external value changes when not focused.
    React.useEffect(() => {
      if (isFocusedRef.current) return;

      if (num === null || num === undefined) {
        setDraft("");
        return;
      }

      const committed = applyCommitRules(num);
      setDraft(format ? format(committed) : String(committed));
    }, [num, applyCommitRules, format]);

    const commitText = React.useCallback(
      (nextDraft: string) => {
        const parsed = parseText(nextDraft);

        if (parsed === null) {
          setNum(null);
          setDraft("");
          return;
        }

        if (parsed === undefined || !Number.isFinite(parsed)) {
          // snap back to last committed value
          if (num === null || num === undefined) setDraft("");
          else {
            const committed = applyCommitRules(num);
            setDraft(format ? format(committed) : String(committed));
          }
          return;
        }

        const committed = applyCommitRules(parsed);
        setNum(committed);
        setDraft(format ? format(committed) : String(committed));
      },
      [num, applyCommitRules, format, parseText, setNum],
    );

    // Allow only characters we might parse; keep it permissive but safe.
    const isAllowedDraft = (s: string) => {
      // allow empty
      if (s === "") return true;

      // allow intermediate sign/decimal states
      if (isIntermediate(s)) return true;

      // digits + optional leading sign + single dot
      // NOTE: formatting may introduce other chars; we only validate user typing here
      return /^[+-]?\d*(\.\d*)?$/.test(s);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value;
      if (!isAllowedDraft(next)) return;

      setDraft(next);

      if (commitMode === "change") {
        const parsed = parseText(next);

        // In "change" mode we only emit when parsable (or empty)
        if (parsed === null) {
          setNum(null);
        } else if (parsed !== undefined && Number.isFinite(parsed)) {
          setNum(applyCommitRules(parsed));
        }
      }
    };

    const stepFrom = React.useCallback(() => {
      const parsed = parseText(draft);
      if (parsed === null) return 0;
      if (parsed === undefined || !Number.isFinite(parsed)) return num ?? 0;
      return parsed;
    }, [draft, num, parseText]);

    const doStep = (dir: 1 | -1, amount: number) => {
      if (disabled || readOnly) return;

      const base = stepFrom();
      const next = applyCommitRules(base + dir * amount);

      setNum(next);
      setDraft(format ? format(next) : String(next));

      // keep focus on input after clicking step buttons
      inputRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      props.onKeyDown?.(e);
      if (e.defaultPrevented || disabled || readOnly) return;
      if (e.key === "Enter") {
        // commit on Enter in both modes (nice UX)
        e.preventDefault();
        commitText(draft);
        return;
      }

      // Optional: ArrowUp/ArrowDown to step when focused
      if (e.key === "ArrowUp") {
        e.preventDefault();
        doStep(1, step);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        doStep(-1, step);
        return;
      }

    };

    const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
      props.onWheel?.(e);
      if (e.defaultPrevented || !wheelStep) return;
      if (!isFocusedRef.current) return;
      if (disabled || readOnly) return;

      // prevent scrolling the page while interacting
      e.preventDefault();

      const amount = wheelStepAmount ?? step;
      const dir: 1 | -1 = e.deltaY < 0 ? 1 : -1;
      doStep(dir, amount);
    };

    return (
      <Input
        {...props}
        ref={(el) => {
          inputRef.current = el;
        }}
        type="text"
        inputMode="decimal"
        disabled={disabled}
        readOnly={readOnly}
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onWheel={handleWheel}
        onFocus={(e) => {
          isFocusedRef.current = true;

          // When focusing, if we have a formatted draft, it’s nicer to show raw numeric text.
          // We only do this if the current draft parses cleanly.
          const parsed = parseText(draft);
          if (format && parsed !== undefined && parsed !== null) {
            setDraft(String(parsed));
            // select text on focus
            requestAnimationFrame(() => inputRef.current?.select());
          }

          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          isFocusedRef.current = false;

          // Always commit on blur (even in "change" mode) to clamp/round/format
          commitText(draft);

          props.onBlur?.(e);
        }}
        className={cn("pm-number-input", className)}
        startAction={
          stepper ? (
            <ButtonPrimitive
              type="button"
              variant="text"
              size="sm"
              className="pm-number-input-step pm-number-input-step-down"
              aria-label={t("number.decrease")}
              disabled={disabled || readOnly}
              onClick={() => doStep(-1, step)}
              leading={<MinusIcon />}
            />
          ) : undefined
        }
        endAction={
          stepper ? (
            <ButtonPrimitive
              type="button"
              variant="text"
              size="sm"
              className="pm-number-input-step pm-number-input-step-up"
              aria-label={t("number.increase")}
              disabled={disabled || readOnly}
              onClick={() => doStep(1, step)}
              leading={<PlusIcon />}
            />
          ) : undefined
        }
      />
    );
  },
);

NumberInput.displayName = "NumberInput";
export default NumberInput;
