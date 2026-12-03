import * as React from "react";
import { useControllableState } from "../../../foundations/hooks/useControllableState";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Textarea, type TextareaProps } from "../textarea";

export type MentionOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type MentionsProps = Omit<
  TextareaProps,
  "value" | "defaultValue" | "onChange"
> & {
  /** Controlled editor value. */
  value?: string;
  /** Initial editor value used when the mentions is uncontrolled. */
  defaultValue?: string;
  /** Called when the editor value changes. */
  onValueChange?: (value: string) => void;
  /** Options available for selection in the mentions. */
  options?: readonly MentionOption[];
  /** Character sequence that opens mention suggestions. */
  trigger?: string;
  /** Called with the text typed after the active trigger. Async data ownership stays with the consumer. */
  onSearch?: (query: string) => void;
  /** Indicates that mention suggestions are currently being loaded. */
  searchPending?: boolean;
  /** Content rendered while mention suggestions are loading. */
  loadingState?: React.ReactNode;
  /** Content rendered when the mention search returns no options. */
  emptyState?: React.ReactNode;
};

export const Mentions = React.forwardRef<HTMLTextAreaElement, MentionsProps>(
  function Mentions(
    {
      value,
      defaultValue = "",
      onValueChange,
      options = [],
      trigger = "@",
      onSearch,
      searchPending = false,
      loadingState,
      emptyState,
      className,
      disabled = false,
      onBlur,
      onFocus,
      onKeyDown,
      onKeyUp,
      onMouseUp,
      onSelect,
      ...props
    },
    ref,
  ) {
    const { t } = useUiI18n();
    const resolvedLoadingState = loadingState ?? t("mentions.loading");
    const resolvedEmptyState = emptyState ?? t("mentions.empty");

    if (!trigger || /\s/.test(trigger)) {
      throw new Error(
        "Mentions trigger must be a non-empty string without whitespace.",
      );
    }

    const [current = "", setCurrent] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    const [open, setOpen] = React.useState(false);
    const [activeIndex, setActiveIndex] = React.useState(0);
    const blurTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );
    const listboxId = React.useId();
    const inputRef = React.useRef<HTMLTextAreaElement | null>(null);
    // Keep the synchronous caret ref for insertion, but also track it in state:
    // moving the caret must re-render the active mention even when the visible
    // option index and open state remain unchanged.
    const caretRef = React.useRef(current.length);
    const [caretPosition, setCaretPosition] = React.useState(current.length);
    const rememberCaret = React.useCallback((position: number) => {
      caretRef.current = position;
      setCaretPosition(position);
    }, []);
    const pendingCaretRef = React.useRef<{
      value: string;
      position: number;
    } | null>(null);

    const assignInputRef = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Restore insertion point after controlled/uncontrolled value has rendered.
    React.useLayoutEffect(() => {
      const pending = pendingCaretRef.current;
      if (!pending || current !== pending.value || !inputRef.current) return;
      inputRef.current.setSelectionRange(pending.position, pending.position);
      pendingCaretRef.current = null;
      rememberCaret(pending.position);
    }, [current, rememberCaret]);

    const cancelPendingBlurClose = React.useCallback(() => {
      if (blurTimerRef.current !== null) {
        clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    }, []);

    React.useEffect(() => cancelPendingBlurClose, [cancelPendingBlurClose]);

    React.useEffect(() => {
      if (disabled) {
        cancelPendingBlurClose();
        setOpen(false);
      }
    }, [cancelPendingBlurClose, disabled]);

    const activeMention = React.useCallback(
      (text: string, caret: number) => {
        // Only the trigger before the selection belongs to the active query.
        // A later mention elsewhere in the textarea must not replace this one.
        const position = Math.max(0, Math.min(text.length, caret));
        if (position < trigger.length) return null;
        const index = text.lastIndexOf(trigger, position - trigger.length);
        if (index < 0) return null;
        const query = text.slice(index + trigger.length, position);
        if (/\s/.test(query)) return null;
        return { index, query };
      },
      [trigger],
    );

    const currentMention = activeMention(current, caretPosition);
    const currentQuery = currentMention?.query ?? "";

    const resolveVisibleOptions = React.useCallback(
      (query: string) => {
        const normalizedQuery = query.trim().toLocaleLowerCase();
        return options
          .map((option, index) => ({ option, index }))
          .filter(({ option }) => {
            if (onSearch || !normalizedQuery) return true;
            return (
              option.label.toLocaleLowerCase().includes(normalizedQuery) ||
              option.value.toLocaleLowerCase().includes(normalizedQuery)
            );
          });
      },
      [onSearch, options],
    );

    const visibleOptions = React.useMemo(
      () => resolveVisibleOptions(currentQuery),
      [currentQuery, resolveVisibleOptions],
    );

    const firstEnabledIndex = React.useMemo(
      () => visibleOptions.find(({ option }) => !option.disabled)?.index ?? -1,
      [visibleOptions],
    );

    const updateSearchState = React.useCallback(
      (next: string, caret: number) => {
        const mention = activeMention(next, caret);
        if (!mention) {
          setOpen(false);
          return;
        }
        const nextVisibleOptions = resolveVisibleOptions(mention.query);
        const nextEnabledIndex =
          nextVisibleOptions.find(({ option }) => !option.disabled)?.index ??
          -1;
        setActiveIndex(nextEnabledIndex >= 0 ? nextEnabledIndex : 0);
        setOpen(true);
        onSearch?.(mention.query);
      },
      [activeMention, onSearch, resolveVisibleOptions],
    );

    const syncCaretSearch = React.useCallback(
      (input: HTMLTextAreaElement) => {
        const caret = input.selectionStart ?? current.length;
        if (caret === caretRef.current) return;
        rememberCaret(caret);
        updateSearchState(current, caret);
      },
      [current, rememberCaret, updateSearchState],
    );

    React.useEffect(() => {
      const activeIsVisible = visibleOptions.some(
        ({ option, index }) => index === activeIndex && !option.disabled,
      );
      if (!activeIsVisible) {
        setActiveIndex(firstEnabledIndex >= 0 ? firstEnabledIndex : 0);
      }
    }, [activeIndex, firstEnabledIndex, visibleOptions]);

    const select = React.useCallback(
      (option: MentionOption) => {
        if (option.disabled) return;
        cancelPendingBlurClose();
        const caret = Math.max(0, Math.min(current.length, caretRef.current));
        const mention = activeMention(current, caret);
        const replacement = `${trigger}${option.value} `;
        const next = mention
          ? `${current.slice(0, mention.index)}${replacement}${current.slice(caret)}`
          : `${current.slice(0, caret)}${replacement}${current.slice(caret)}`;
        const position = (mention?.index ?? caret) + replacement.length;
        pendingCaretRef.current = { value: next, position };
        setCurrent(next);
        setOpen(false);
      },
      [activeMention, cancelPendingBlurClose, current, setCurrent, trigger],
    );

    const enabledOptions = visibleOptions.filter(
      ({ option }) => !option.disabled,
    );

    const moveActive = (direction: 1 | -1) => {
      if (!enabledOptions.length) return;
      const currentEnabledIndex = enabledOptions.findIndex(
        ({ index }) => index === activeIndex,
      );
      const base = currentEnabledIndex >= 0 ? currentEnabledIndex : 0;
      const next =
        (base + direction + enabledOptions.length) % enabledOptions.length;
      setActiveIndex(enabledOptions[next].index);
    };

    const showPopup =
      !disabled &&
      open &&
      (searchPending ||
        visibleOptions.length > 0 ||
        Boolean(resolvedEmptyState));
    const activeOption = visibleOptions.find(
      ({ index }) => index === activeIndex,
    )?.option;
    const activeOptionId =
      showPopup && !searchPending && activeOption && !activeOption.disabled
        ? `${listboxId}-option-${activeIndex}`
        : undefined;

    return (
      <div className={cn("pm-mentions", className)}>
        <Textarea
          {...props}
          ref={assignInputRef}
          value={current}
          disabled={disabled}
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={showPopup}
          aria-controls={showPopup ? listboxId : undefined}
          aria-activedescendant={activeOptionId}
          onChange={(event) => {
            const next = event.target.value;
            const caret = event.currentTarget.selectionStart ?? next.length;
            rememberCaret(caret);
            setCurrent(next);
            updateSearchState(next, caret);
          }}
          onSelect={(event) => {
            syncCaretSearch(event.currentTarget);
            onSelect?.(event);
          }}
          onKeyUp={(event) => {
            // React's synthetic onSelect does not consistently fire for an
            // already-focused textarea after a programmatic caret move. Real
            // keyboard navigation always produces keyup, so sync here too.
            syncCaretSearch(event.currentTarget);
            onKeyUp?.(event);
          }}
          onMouseUp={(event) => {
            // Pointer placement or selection can move the editing caret.
            syncCaretSearch(event.currentTarget);
            onMouseUp?.(event);
          }}
          onFocus={(event) => {
            cancelPendingBlurClose();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            cancelPendingBlurClose();
            blurTimerRef.current = setTimeout(() => {
              blurTimerRef.current = null;
              setOpen(false);
            }, 200);
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            if (showPopup) {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                moveActive(1);
                return;
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                moveActive(-1);
                return;
              }
              if (event.key === "Home" && enabledOptions.length) {
                event.preventDefault();
                setActiveIndex(enabledOptions[0].index);
                return;
              }
              if (event.key === "End" && enabledOptions.length) {
                event.preventDefault();
                setActiveIndex(enabledOptions[enabledOptions.length - 1].index);
                return;
              }
              if (
                event.key === "Enter" &&
                activeOption &&
                !activeOption.disabled &&
                !searchPending
              ) {
                event.preventDefault();
                select(activeOption);
                return;
              }
              if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
                return;
              }
            }
            onKeyDown?.(event);
          }}
        />

        {showPopup ? (
          <div
            id={listboxId}
            role="listbox"
            className="pm-mentions-popover"
            dir={props.dir}
            aria-busy={searchPending}
          >
            {searchPending ? (
              <div className="pm-mentions-state" role="status">
                {resolvedLoadingState}
              </div>
            ) : visibleOptions.length === 0 ? (
              <div className="pm-mentions-state">{resolvedEmptyState}</div>
            ) : (
              <div className="pm-mentions-list">
                {visibleOptions.map(({ option, index }) => (
                  <div
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={activeIndex === index}
                    aria-disabled={option.disabled || undefined}
                    key={option.value}
                    className="pm-mentions-item"
                    data-selected={activeIndex === index || undefined}
                    data-disabled={option.disabled || undefined}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(index);
                    }}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      if (!option.disabled) select(option);
                    }}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  },
);

Mentions.displayName = "Mentions";
