/**
 * A token-driven, semantic select component.
 * @category Inputs
 * @sidebar 7
 */

import * as SelectPrimitive from "@radix-ui/react-select";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../command";
import { Spinner } from "../spinner";

export type SelectSize = "sm" | "md" | "lg";

export interface SelectOption {
  /** Stable option value. */
  value: string;

  /** User-facing option label. */
  label: React.ReactNode;

  /**
   * Plain-text representation used by searchable Select for matching and the
   * collapsed trigger when `label` is not itself text.
   */
  textValue?: string;

  /** Optional secondary content shown below the label in searchable mode. */
  description?: React.ReactNode;

  /** Prevent selection of this option. */
  disabled?: boolean;
}

export interface SelectTriggerProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Trigger
> {
  /**
   * Placeholder text/content shown when no value is selected.
   */
  placeholder?: React.ReactNode;

  /**
   * Size preset for the trigger.
   * @defaultValue "md"
   */
  size?: SelectSize;
}

export const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  SelectTriggerProps
>(({ className, children, placeholder, size = "md", ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    data-size={size}
    className={cn("pm-select-trigger", className)}
    {...props}
  >
    <SelectPrimitive.Value
      data-slot="select-value"
      className="pm-select-value"
      placeholder={placeholder}
    />

    {children}

    <SelectPrimitive.Icon data-slot="select-icon" className="pm-select-icon">
      <ChevronDownIcon className="pm-select-icon-inner" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));

SelectTrigger.displayName = "SelectTrigger";

export interface SelectContentProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Content
> {}

export const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  SelectContentProps
>(
  (
    { className, children, position = "popper", sideOffset = 4, ...props },
    ref,
  ) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        data-slot="select-content"
        className={cn("pm-select-content", className)}
        position={position}
        sideOffset={sideOffset}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton
          data-slot="select-scroll-button"
          className="pm-select-scroll-button"
        >
          <ChevronUpIcon className="pm-select-scroll-icon" />
        </SelectPrimitive.ScrollUpButton>

        <SelectPrimitive.Viewport
          data-slot="select-viewport"
          className="pm-select-viewport"
        >
          {children}
        </SelectPrimitive.Viewport>

        <SelectPrimitive.ScrollDownButton
          data-slot="select-scroll-button"
          className="pm-select-scroll-button"
        >
          <ChevronDownIcon className="pm-select-scroll-icon" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  ),
);

SelectContent.displayName = "SelectContent";

export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

export interface SelectLabelProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Label
> {}

export const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  SelectLabelProps
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    data-slot="select-label"
    className={cn("pm-select-label", className)}
    {...props}
  />
));

SelectLabel.displayName = "SelectLabel";

export interface SelectItemProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Item
> {}

export const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  SelectItemProps
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    data-slot="select-item"
    className={cn("pm-select-item", className)}
    {...props}
  >
    <SelectPrimitive.ItemIndicator
      data-slot="select-item-indicator"
      className="pm-select-item-indicator"
    >
      <CheckIcon className="pm-select-item-check" />
    </SelectPrimitive.ItemIndicator>

    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));

SelectItem.displayName = "SelectItem";

export interface SelectSeparatorProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Separator
> {}

export const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  SelectSeparatorProps
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    data-slot="select-separator"
    className={cn("pm-select-separator", className)}
    {...props}
  />
));

SelectSeparator.displayName = "SelectSeparator";

/**
 * Raw Radix root for advanced/custom select composition.
 */
export const SelectRoot = SelectPrimitive.Root;

type SelectRootProps = React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Root
>;

export interface SelectProps extends Omit<SelectRootProps, "children"> {
  /**
   * Declarative options used by the standard Plugmatica select.
   *
   * For advanced/custom composition, omit this property and provide
   * SelectTrigger / SelectContent / SelectItem children instead.
   */
  options?: readonly SelectOption[];

  /** Placeholder shown when no value is selected. */
  placeholder?: React.ReactNode;

  /**
   * Trigger size.
   * @defaultValue "md"
   */
  size?: SelectSize;

  /**
   * Enable searchable combobox behaviour on Select. Static option sets are
   * filtered locally by default. Providing `onSearchValueChange` lets callers
   * replace the option page from a remote/server-side query instead.
   * @defaultValue false
   */
  searchable?: boolean;

  /** Controlled search text used in searchable mode. */
  searchValue?: string;

  /** Initial search text when `searchValue` is uncontrolled. */
  defaultSearchValue?: string;

  /**
   * Called when search text changes. When supplied, Select assumes the caller
   * owns filtering/querying and renders the supplied `options` as-is.
   */
  onSearchValueChange?: (value: string) => void;

  /** Placeholder shown inside the searchable input. */
  searchPlaceholder?: string;

  /**
   * Minimum number of non-whitespace characters required before searchable
   * results are shown. Useful for large remote collections where opening the
   * control must not enumerate the whole entity set.
   * @defaultValue 0
   */
  minSearchLength?: number;

  /** Optional content shown while the search text is below `minSearchLength`. */
  minimumSearchContent?: React.ReactNode;

  /** Content shown when searchable mode has no matching/current results. */
  emptyContent?: React.ReactNode;

  /** Whether the searchable option collection is currently loading. */
  loading?: boolean;

  /** Whether another remotely queried result page exists. */
  hasMore?: boolean;

  /** Called when the user asks for the next remote result page. */
  onLoadMore?: () => void;

  /** Whether the next remote result page is currently loading. */
  loadingMore?: boolean;

  /** Label for the optional load-more action. */
  loadMoreLabel?: React.ReactNode;

  /**
   * Props applied to the generated trigger in declarative mode. This is useful
   * for form integration (`id`, `onBlur`, ARIA relationships, etc.).
   */
  triggerProps?: Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "value" | "onChange"
  >;

  /** Ref applied to the generated trigger in declarative mode. */
  triggerRef?: React.Ref<HTMLButtonElement>;

  /** Accessible name applied to the generated select trigger. */
  "aria-label"?: string;

  /** Accessible description relationship applied to the generated trigger. */
  "aria-describedby"?: string;

  /** Accessible label relationship applied to the generated trigger. */
  "aria-labelledby"?: string;

  /**
   * Advanced compound-select content.
   *
   * Normally plugins should prefer `options`.
   */
  children?: React.ReactNode;
}

function optionText(option: SelectOption): string {
  if (option.textValue) return option.textValue;
  if (typeof option.label === "string" || typeof option.label === "number") {
    return String(option.label);
  }
  return option.value;
}

function SearchableSelect({
  options,
  placeholder,
  size,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  searchValue,
  defaultSearchValue,
  onSearchValueChange,
  searchPlaceholder,
  minSearchLength,
  minimumSearchContent,
  emptyContent,
  loading,
  hasMore,
  onLoadMore,
  loadingMore,
  loadMoreLabel,
  triggerProps,
  triggerRef,
  disabled,
  required,
  name,
  autoComplete,
  form,
  dir,
  ariaLabel,
  ariaDescribedBy,
  ariaLabelledBy,
}: {
  options: readonly SelectOption[];
  placeholder?: React.ReactNode;
  size: SelectSize;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  searchValue?: string;
  defaultSearchValue?: string;
  onSearchValueChange?: (value: string) => void;
  searchPlaceholder?: string;
  minSearchLength: number;
  minimumSearchContent?: React.ReactNode;
  emptyContent?: React.ReactNode;
  loading: boolean;
  hasMore: boolean;
  onLoadMore?: () => void;
  loadingMore: boolean;
  loadMoreLabel?: React.ReactNode;
  triggerProps?: SelectProps["triggerProps"];
  triggerRef?: React.Ref<HTMLButtonElement>;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  autoComplete?: string;
  form?: string;
  dir?: "ltr" | "rtl";
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaLabelledBy?: string;
}) {
  const { t } = useUiI18n();
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false);
  const [internalSearch, setInternalSearch] = React.useState(
    defaultSearchValue ?? "",
  );
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [listboxId, setListboxId] = React.useState<string | undefined>();
  const captureListbox = React.useCallback((node: HTMLDivElement | null) => {
    setListboxId(node?.id || undefined);
  }, []);

  const resolvedValue = value ?? internalValue;
  const resolvedOpen = open ?? internalOpen;
  const resolvedSearch = searchValue ?? internalSearch;
  const remoteSearch = onSearchValueChange !== undefined;

  const effectivePlaceholder = placeholder ?? t("select.placeholder");
  const effectiveSearchPlaceholder =
    searchPlaceholder ?? t("select.searchPlaceholder");
  const effectiveEmptyContent = emptyContent ?? t("select.empty");
  const effectiveLoadMoreLabel = loadMoreLabel ?? t("select.loadMore");
  const normalizedMinimumSearchLength = Math.max(
    0,
    Math.floor(minSearchLength),
  );
  const normalizedSearch = resolvedSearch.trim();
  const belowMinimumSearchLength =
    normalizedMinimumSearchLength > 0 &&
    normalizedSearch.length < normalizedMinimumSearchLength;
  const effectiveMinimumSearchContent =
    minimumSearchContent ??
    t("select.minimumSearchCharacters", {
      count: normalizedMinimumSearchLength,
    });

  const visibleOptions = React.useMemo(() => {
    if (belowMinimumSearchLength) {
      return options.filter((option) => option.value === resolvedValue);
    }
    if (remoteSearch || !normalizedSearch) return options;
    const term = normalizedSearch.toLocaleLowerCase();
    return options.filter((option) =>
      optionText(option).toLocaleLowerCase().includes(term),
    );
  }, [
    belowMinimumSearchLength,
    normalizedSearch,
    options,
    remoteSearch,
    resolvedValue,
  ]);

  const selected = React.useMemo(
    () => options.find((option) => option.value === resolvedValue),
    [options, resolvedValue],
  );
  const selectedLabel = selected ? optionText(selected) : null;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  const setSearch = React.useCallback(
    (next: string) => {
      if (searchValue === undefined) setInternalSearch(next);
      onSearchValueChange?.(next);
    },
    [onSearchValueChange, searchValue],
  );

  const selectValue = React.useCallback(
    (next: string) => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
      setOpen(false);
    },
    [onValueChange, setOpen, value],
  );

  const {
    className: triggerClassName,
    disabled: triggerDisabled,
    onBlur,
    "aria-label": triggerAriaLabel,
    "aria-describedby": triggerAriaDescribedBy,
    "aria-labelledby": triggerAriaLabelledBy,
    ...restTriggerProps
  } = triggerProps ?? {};
  const isDisabled = Boolean(disabled || triggerDisabled);

  return (
    <Popover open={resolvedOpen} onOpenChange={setOpen}>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={resolvedValue}
          autoComplete={autoComplete}
          form={form}
          disabled={isDisabled}
        />
      ) : null}
      <PopoverTrigger asChild>
        <button
          {...restTriggerProps}
          ref={triggerRef}
          type="button"
          role="combobox"
          dir={dir}
          data-slot="select-trigger"
          data-searchable="true"
          data-size={size}
          className={cn(
            "pm-select-trigger",
            "pm-select-searchable-trigger",
            triggerClassName,
          )}
          disabled={isDisabled}
          onBlur={onBlur}
          aria-haspopup="listbox"
          aria-expanded={resolvedOpen}
          aria-controls={resolvedOpen ? listboxId : undefined}
          aria-required={required || undefined}
          aria-label={ariaLabel ?? triggerAriaLabel}
          aria-describedby={ariaDescribedBy ?? triggerAriaDescribedBy}
          aria-labelledby={ariaLabelledBy ?? triggerAriaLabelledBy}
        >
          <span
            data-slot="select-value"
            className={cn(
              "pm-select-value",
              !selectedLabel && "pm-select-searchable-placeholder",
            )}
          >
            {selectedLabel ?? effectivePlaceholder}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className="pm-select-icon-inner pm-select-searchable-chevron"
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        dir={dir}
        align="start"
        className="pm-select-search-content"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          searchInputRef.current?.focus({ preventScroll: true });
        }}
      >
        <Command shouldFilter={false} loop aria-busy={loading || undefined}>
          <CommandInput
            ref={searchInputRef}
            value={resolvedSearch}
            onValueChange={setSearch}
            loading={loading}
            placeholder={effectiveSearchPlaceholder}
            aria-label={effectiveSearchPlaceholder}
          />
          {belowMinimumSearchLength ? (
            <div className="pm-select-search-hint" role="status">
              {effectiveMinimumSearchContent}
            </div>
          ) : null}
          <CommandList ref={captureListbox} className="pm-select-search-list">
            <CommandEmpty>
              {belowMinimumSearchLength ? null : loading ? (
                <span className="pm-select-search-empty-loading">
                  <Spinner size="sm" /> {t("select.loading")}
                </span>
              ) : (
                effectiveEmptyContent
              )}
            </CommandEmpty>
            {visibleOptions.length > 0 ? (
              <CommandGroup>
                {visibleOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="pm-select-search-item"
                    onSelect={() => {
                      if (!option.disabled) selectValue(option.value);
                    }}
                    leading={
                      <span
                        className="pm-select-search-indicator"
                        aria-hidden="true"
                      >
                        {option.value === resolvedValue ? (
                          <CheckIcon className="pm-select-search-check" />
                        ) : null}
                      </span>
                    }
                  >
                    <span className="pm-select-search-option">
                      <span className="pm-select-search-option-label">
                        {option.label}
                      </span>
                      {option.description ? (
                        <span className="pm-select-search-option-description">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
          </CommandList>
        </Command>
        {/* Remote pagination is a separate action, not a cmdk option. Keeping
            it outside the command keyboard dispatcher preserves native clicks
            and avoids mixing selection events with pagination controls. */}
        {hasMore && onLoadMore ? (
          <div className="pm-select-search-footer">
            <button
              type="button"
              className="pm-select-search-load-more"
              onClick={onLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? <Spinner size="sm" /> : null}
              {effectiveLoadMoreLabel}
            </button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Standard Plugmatica select.
 *
 * Prefer the declarative `options` API for normal plugin usage. Add
 * `searchable` when the same semantic control needs local or server-backed
 * search. Compound primitives remain available for advanced composition.
 */
export function Select({
  options,
  placeholder,
  size = "md",
  searchable = false,
  searchValue,
  defaultSearchValue,
  onSearchValueChange,
  searchPlaceholder,
  minSearchLength = 0,
  minimumSearchContent,
  emptyContent,
  loading = false,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  loadMoreLabel,
  triggerProps,
  triggerRef,
  children,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
  autoComplete,
  form,
  dir,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-labelledby": ariaLabelledBy,
}: SelectProps) {
  if (searchable) {
    return (
      <SearchableSelect
        options={options ?? []}
        placeholder={placeholder}
        size={size}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        searchValue={searchValue}
        defaultSearchValue={defaultSearchValue}
        onSearchValueChange={onSearchValueChange}
        searchPlaceholder={searchPlaceholder}
        minSearchLength={minSearchLength}
        minimumSearchContent={minimumSearchContent}
        emptyContent={emptyContent}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={onLoadMore}
        loadingMore={loadingMore}
        loadMoreLabel={loadMoreLabel}
        triggerProps={triggerProps}
        triggerRef={triggerRef}
        disabled={disabled}
        required={required}
        name={name}
        autoComplete={autoComplete}
        form={form}
        dir={dir}
        ariaLabel={ariaLabel}
        ariaDescribedBy={ariaDescribedBy}
        ariaLabelledBy={ariaLabelledBy}
      />
    );
  }

  /* Advanced composition mode. */
  if (options === undefined) {
    return (
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
        required={required}
        name={name}
        autoComplete={autoComplete}
        form={form}
        dir={dir}
      >
        {children}
      </SelectPrimitive.Root>
    );
  }

  /* Standard declarative mode. */
  return (
    <SelectPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={disabled}
      required={required}
      name={name}
      autoComplete={autoComplete}
      form={form}
      dir={dir}
    >
      <SelectTrigger
        {...triggerProps}
        ref={triggerRef}
        placeholder={placeholder}
        size={size}
        disabled={disabled || triggerProps?.disabled}
        aria-label={ariaLabel ?? triggerProps?.["aria-label"]}
        aria-describedby={ariaDescribedBy ?? triggerProps?.["aria-describedby"]}
        aria-labelledby={ariaLabelledBy ?? triggerProps?.["aria-labelledby"]}
      />

      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            textValue={option.textValue}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectPrimitive.Root>
  );
}

Select.displayName = "Select";
