import { Check as CheckIcon, Copy as CopyIcon } from "lucide-react";
import * as React from "react";
import type { SemanticExtensionProps } from "../../../extensions";
import { useUiI18n } from "../../../i18n";
import { Button, type ButtonProps } from "./Button";

type CopyButtonBaseProps = Omit<
  ButtonProps,
  | "action"
  | "onClick"
  | "type"
  | "extension"
  | "instanceKey"
  | "extensionContext"
>;

/**
 * Props for {@link CopyButton}.
 *
 * CopyButton is a standard Plugmatica action. Its clipboard work is the owner
 * action and participates in the same `action.click` lifecycle as Button.
 *
 * @public
 */
export interface CopyButtonProps
  extends CopyButtonBaseProps,
    SemanticExtensionProps {
  /**
   * The string value to copy to the clipboard.
   */
  value: string;

  /**
   * Label used when no `children` are provided and the button is not icon-only.
   *
   * @defaultValue "Copy"
   */
  label?: string;

  /**
   * Label used after copying when no `children` are provided and the button is not icon-only.
   *
   * @defaultValue "Copied"
   */
  copiedLabel?: string;

  /**
   * Duration in milliseconds to keep the "copied" state.
   *
   * @defaultValue 1500
   */
  timeoutMs?: number;

  /**
   * Optional callback invoked after a successful copy.
   */
  onCopied?: (value: string) => void;

  /**
   * Optional callback invoked after a failed copy.
   */
  onCopyError?: (error: unknown) => void;

  /**
   * Icon shown before copying.
   *
   * @defaultValue a copy icon
   */
  copyIcon?: React.ReactNode;

  /**
   * Icon shown after copying.
   *
   * @defaultValue a check icon
   */
  copiedIcon?: React.ReactNode;

  /**
   * Accessible label used when the button is icon-only (no `children`).
   *
   * @remarks
   * - Icon-only buttons must have an accessible name (`aria-label` or `aria-labelledby`).
   * - If you pass `aria-label` yourself, it takes precedence over this prop.
   *
   * @defaultValue "Copy"
   */
  iconOnlyLabel?: string;

  /**
   * Accessible label used after copying when the button is icon-only (no `children`).
   *
   * @remarks
   * If you pass `aria-label` yourself, it takes precedence over this prop.
   *
   * @defaultValue "Copied"
   */
  iconOnlyCopiedLabel?: string;
}

/**
 * A helper button that copies text to the clipboard and briefly shows a “Copied” state.
 *
 * @remarks
 * - Inherits all visual/behavioral props from {@link Button}.
 * - Uses a copy icon by default and swaps to a check icon after copying.
 * - Becomes **icon-only automatically** when `children` is not provided.
 *   In icon-only mode, the component will set `aria-label` for you (unless you pass one).
 *
 * @example
 * ```tsx
 * // Simple copy button (label inferred)
 * <CopyButton value={apiKey} variant="outlined" />
 *
 * // Custom label
 * <CopyButton value={url} variant="filled" color="secondary">Copy URL</CopyButton>
 *
 * // Icon-only (no children => icon-only)
 * <CopyButton
 *   value={token}
 *   variant="text"
 *   size="md"
 *   shape="circle"
 *   aria-label="Copy token"
 * />
 * ```
 *
 * @public
 */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      value,
      label,
      copiedLabel,
      iconOnlyLabel,
      iconOnlyCopiedLabel,
      timeoutMs = 1500,
      onCopied,
      onCopyError,
      children,
      copyIcon,
      copiedIcon,
      ...buttonProps
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const effectiveLabel = label ?? t("actions.copy");
    const effectiveCopiedLabel = copiedLabel ?? t("status.copied");
    const effectiveIconOnlyLabel = iconOnlyLabel ?? t("actions.copy");
    const effectiveIconOnlyCopiedLabel =
      iconOnlyCopiedLabel ?? t("status.copied");
    const [copied, setCopied] = React.useState(false);
    const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    React.useEffect(() => {
      return () => {
        if (timerRef.current != null) clearTimeout(timerRef.current);
      };
    }, []);

    async function copyToClipboard(text: string) {
      // Prefer async clipboard API when available
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }

      // Fallback for older browsers / restricted contexts
      if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.readOnly = true;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.left = "-9999px";
        textarea.style.top = "0";
        document.body.appendChild(textarea);
        let accepted = false;
        try {
          textarea.select();
          accepted = document.execCommand("copy");
        } finally {
          document.body.removeChild(textarea);
        }
        if (!accepted) {
          throw new Error("Clipboard copy was rejected by the browser");
        }
        return;
      }

      throw new Error("Clipboard not available");
    }

    async function copyAction() {
      try {
        await copyToClipboard(value);
        setCopied(true);
        onCopied?.(value);

        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), timeoutMs);

        return value;
      } catch (error) {
        onCopyError?.(error);
        throw error;
      }
    }

    const hasLabel = React.Children.count(children) > 0;

    const defaultText = copied ? effectiveCopiedLabel : effectiveLabel;

    // Without children, the configured label is visible by default. Supplying an
    // explicit accessible name or an empty label opts into icon-only rendering.
    const explicitAria =
      buttonProps["aria-label"] || buttonProps["aria-labelledby"];

    const wantsNoVisibleLabel =
      !hasLabel && (label === "" || copiedLabel === "");
    const isIconOnly = !hasLabel && (wantsNoVisibleLabel || !!explicitAria);

    const computedAriaLabel =
      explicitAria != null
        ? undefined // user is controlling a11y name (aria-label/labelledby)
        : isIconOnly
          ? copied
            ? effectiveIconOnlyCopiedLabel
            : effectiveIconOnlyLabel
          : undefined;

    const currentIcon = copied
      ? (copiedIcon ?? <CheckIcon />)
      : (copyIcon ?? <CopyIcon />);

    return (
      <>
        <Button
          {...buttonProps}
          ref={ref}
          type="button"
          action={copyAction}
          leading={currentIcon}
          data-copied={copied ? "true" : undefined}
          aria-label={computedAriaLabel}
        >
          {/* If caller provides children, use them. Otherwise fall back to label text. */}
          {hasLabel ? children : isIconOnly ? null : defaultText}
        </Button>

        {/* Screen reader announcement for copy success */}
        <span className="sr-only" aria-live="polite">
          {copied ? effectiveCopiedLabel : ""}
        </span>
      </>
    );
  },
);

CopyButton.displayName = "CopyButton";
export default CopyButton;
