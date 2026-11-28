import { SearchIcon, XIcon } from "lucide-react";
import * as React from "react";
import { useControllableState } from "../../../../foundations/hooks";
import { useUiI18n } from "../../../../i18n";
import { ButtonPrimitive } from "../../button/Button";
import { Input, type InputProps } from "../Input";

export interface SearchInputProps extends Omit<InputProps, "type"> {
  /**
   * When true, shows a clear button when there's text.
   */
  clearable?: boolean;

  /**
   * Optional aria-label for the clear button.
   */
  clearLabel?: string;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      className,
      clearable = true,
      clearLabel,
      disabled,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const effectiveClearLabel = clearLabel ?? t("table.clearSearch");
    const [text, setText, isControlled] = useControllableState<string>({
      value: value !== undefined ? String(value) : undefined,
      defaultValue: defaultValue !== undefined ? String(defaultValue) : "",
      // We keep event-based onChange for <Input>, so we don't use this hook's onChange.
    });

    const currentValue = String(text ?? "");
    const hasValue = currentValue.length > 0;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setText(e.target.value);
      onChange?.(e);
    };

    const clear = () => {
      const input = inputRef.current;
      if (!input || input.disabled || input.readOnly) return;

      // Use the browser's value setter so React's input-value tracker sees a
      // genuine input event. A hand-built ChangeEvent omits nativeEvent,
      // preventDefault, and the real input target, breaking form consumers.
      const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (nativeSetter) nativeSetter.call(input, "");
      else input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      setText("");
      input.focus();
    };

    return (
      <Input
        ref={setInputRef}
        type="search"
        disabled={disabled}
        value={isControlled ? value : currentValue}
        onChange={handleChange}
        className={className}
        prefix={<SearchIcon aria-hidden="true" />}
        endAction={
          clearable && hasValue ? (
            <ButtonPrimitive
              type="button"
              variant="filled"
              color="secondary"
              className="pm-search-input-clear"
              aria-label={effectiveClearLabel}
              disabled={disabled || props.readOnly}
              onClick={clear}
              leading={<XIcon aria-hidden="true" />}
            />
          ) : null
        }
        {...props}
      />
    );
  },
);

SearchInput.displayName = "SearchInput";
