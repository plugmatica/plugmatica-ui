import * as React from "react";
import type { SemanticExtensionProps } from "../../../extensions";
import { cn } from "../../../foundations/lib/cn";
import { hasRenderableNode } from "../../../foundations/lib/content";
import { Spinner } from "../spinner/index";
import {
  createSemanticButton,
  type ActionInvocationPayload,
  type ButtonActionProps,
} from "./createSemanticButton";

/**
 * Visual style of the button.
 * @public
 */
export type ButtonVariant =
  | "solid"
  | "outlined"
  | "dashed"
  | "filled"
  | "text"
  | "link";

/**
 * Semantic color intent of the button.
 * @public
 */
export type ButtonColor =
  | "default"
  | "primary"
  | "secondary"
  | "destructive"
  | "success"
  | "warning"
  | "info";

/**
 * Size preset for the button.
 *
 * @remarks
 * - There is no dedicated `"icon"` size.
 * - Icon-only buttons (no label) become square automatically based on the selected size.
 *
 * @public
 */
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Icon glyph size.
 *
 * @remarks
 * Defaults to the selected {@link ButtonSize}, but can be overridden for
 * dense toolbars and application chrome.
 *
 * @public
 */
export type ButtonIconSize = "sm" | "md" | "lg";

/**
 * Button density.
 *
 * @remarks
 * - `"default"` uses the standard control heights and padding.
 * - `"compact"` keeps the same semantic size scale but tightens the chrome
 *   for toolbars, top bars, and dense plugin surfaces.
 *
 * @public
 */
export type ButtonDensity = "default" | "compact";

/**
 * Shape of the button.
 *
 * @remarks
 * - `"default"` uses `--btn-radius`.
 * - `"round"` uses a pill radius.
 * - `"circle"` forces a circle for icon-only buttons (or any square layout).
 *
 * @public
 */
export type ButtonShape = "default" | "round" | "circle";

/**
 * Alignment of the button content.
 * @public
 */
export type ButtonJustify = "start" | "center" | "end" | "between";

/**
 * Props for {@link Button}.
 *
 * The component accepts all native button props via `React.ButtonHTMLAttributes<HTMLButtonElement>`.
 *
 * @remarks
 * ## Accessibility
 * - If the button renders without visible text (icon-only), you MUST provide an accessible name using
 *   `aria-label` or `aria-labelledby`.
 * - The icon itself should generally be `aria-hidden="true"` so it does not become the accessible name.
 *
 * ## Rendering rules
 * - If `children` is present, the button is treated as having a visible label.
 * - If `children` is empty and `leading` or `trailing` is provided, the button becomes icon-only automatically.
 * - If `loading` is true, the button is disabled and a spinner is shown:
 *   - replacing `leading` if present
 *   - otherwise shown before the label
 *
 * ## Styling
 * - Token-driven: styling is controlled through CSS variables like `--btn-*`.
 * - Uses semantic class `.pm-btn` and attributes like `data-variant`,
 *   `data-color`, `data-size`, `data-icon-size`, `data-density`, and `data-shape`.
 *
 * @example
 * ```tsx
 * <Button color="primary" variant="solid">Primary</Button>
 * <Button variant="outlined" leading={<SearchIcon aria-hidden="true" />}>
 *   Search
 * </Button>
 * <Button
 *   leading={<XIcon aria-hidden="true" />}
 *   aria-label="Close"
 *   shape="circle"
 * />
 * ```
 *
 * @public
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    SemanticExtensionProps {
  /**
   * Visual style of the button.
   * @defaultValue "solid"
   */
  variant?: ButtonVariant;

  /**
   * Semantic color intent.
   * @defaultValue "default"
   */
  color?: ButtonColor;

  /**
   * Size preset of the button.
   * @defaultValue "md"
   */
  size?: ButtonSize;

  /**
   * Icon glyph size. Defaults to the selected `size`.
   *
   * Use this when the button chrome should stay compact while the icon needs
   * stronger visual presence.
   *
   * @defaultValue same as `size`
   */
  iconSize?: ButtonIconSize;

  /**
   * Visual density of the button chrome.
   *
   * @defaultValue "default"
   */
  density?: ButtonDensity;

  /**
   * Button shape.
   * @defaultValue "default"
   */
  shape?: ButtonShape;

  /**
   * Content alignment.
   * @defaultValue "center"
   */
  justify?: ButtonJustify;

  /** Fill the available inline size; keeps the normal action lifecycle. */
  fullWidth?: boolean;
  /** Allow multi-line content and grow the control height to fit. */
  multiline?: boolean;

  /**
   * Optional icon rendered on the left of the label.
   */
  leading?: React.ReactNode;

  /**
   * Optional icon or element rendered on the right of the label.
   */
  trailing?: React.ReactNode;

  /**
   * Built-in loading state. When `true`, the button is disabled.
   *
   * @remarks
   * - If a `leading` icon is provided, it will be replaced by a spinner.
   * - If no `leading` icon is provided, a spinner is shown before the label.
   *
   * @defaultValue false
   */
  loading?: boolean;

  /**
   * If true, Button clones a single child element and applies button styling/behavior to it.
   */
  asChild?: boolean;

  /** Stable ordering hint when Button participates in an ordered action collection. */
  extensionOrder?: number;

  /** Owner action executed through the Plugmatica action operation lifecycle. */
  action?: (payload: ActionInvocationPayload) => unknown | Promise<unknown>;

  /** Optional runtime payload exposed to action hooks/contributions. */
  actionData?: unknown | (() => unknown);

  /** Called after a completed owner/replacement action. */
  onActionResult?: (result: unknown | undefined) => void;

  /** Called when action execution fails. */
  onActionError?: (error: Error) => void;
}

type ButtonVisualProps = Omit<ButtonProps, keyof ButtonActionProps>;

type ButtonAsChildElementProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
};

/**
 * Package-internal presentational button used by composite UI-kit components.
 * It deliberately does not register an extension action.
 *
 * @internal
 */
export const ButtonPrimitive = React.forwardRef<
  HTMLButtonElement,
  ButtonVisualProps
>(
  (
    {
      type = "button",
      variant = "solid",
      color = "default",
      size = "md",
      iconSize,
      density = "default",
      shape = "default",
      justify = "center",
      fullWidth = false,
      multiline = false,
      className,
      onClick,
      tabIndex,
      "aria-disabled": ariaDisabled,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      leading,
      trailing,
      loading = false,
      disabled,
      asChild = false,
      children,
      ...props
    },
    ref,
  ) => {
    const asChildElement = asChild ? React.Children.only(children) : undefined;

    if (
      asChild &&
      (!React.isValidElement<ButtonAsChildElementProps>(asChildElement) ||
        asChildElement.type === React.Fragment)
    ) {
      throw new Error("Button: asChild expects a single React element child.");
    }

    const asChildProps = React.isValidElement<ButtonAsChildElementProps>(
      asChildElement,
    )
      ? asChildElement.props
      : undefined;
    const labelChildren = asChild ? asChildProps?.children : children;
    const hasLabel = hasRenderableNode(labelChildren);
    const resolvedIconSize = iconSize ?? size;
    const isDisabled = Boolean(disabled || loading);
    const childRef = asChildProps?.ref;
    const composedRef = React.useMemo(
      () => (node: HTMLElement | null) => {
        const cleanups = [childRef, ref].map((target) => {
          if (typeof target === "function")
            return target(node as HTMLButtonElement | null);
          if (target) target.current = node as HTMLButtonElement | null;
          return undefined;
        });
        return () => {
          [childRef, ref].forEach((target, index) => {
            if (typeof cleanups[index] === "function") cleanups[index]();
            else if (typeof target === "function") target(null);
            else if (target) target.current = null;
          });
        };
      },
      [childRef, ref],
    );
    const resolvedAriaLabel =
      ariaLabel ?? (asChild ? asChildProps?.["aria-label"] : undefined);
    const resolvedAriaLabelledBy =
      ariaLabelledBy ??
      (asChild ? asChildProps?.["aria-labelledby"] : undefined);

    // If loading: show spinner (replaces leading if present)
    const leadingNode = loading ? <Spinner size={resolvedIconSize} /> : leading;
    const hasLeading = !!leadingNode;
    const hasTrailing = !!trailing;

    // Icon-only is inferred: no label + exactly one icon/spinner present.
    const isIconOnly =
      !hasLabel && (hasLeading || hasTrailing) && !(hasLeading && hasTrailing);

    React.useEffect(() => {
      if (
        process.env.NODE_ENV !== "production" &&
        isIconOnly &&
        !resolvedAriaLabel &&
        !resolvedAriaLabelledBy
      ) {
        // eslint-disable-next-line no-console
        console.warn(
          "Button: icon-only buttons must have an accessible name via aria-label or aria-labelledby.",
        );
      }
    }, [isIconOnly, resolvedAriaLabel, resolvedAriaLabelledBy]);

    const handleButtonClick: React.MouseEventHandler<HTMLButtonElement> = (
      event,
    ) => {
      if (isDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      onClick?.(event);
    };

    const handleAsChildClick: React.MouseEventHandler<HTMLElement> = (
      event,
    ) => {
      if (isDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      asChildProps?.onClick?.(event);

      if (!event.defaultPrevented) {
        onClick?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
      }
    };

    const content = (
      <span className="pm-btn-content" data-justify={justify}>
        {hasLeading || (loading && !leading) ? (
          <span
            className={cn(
              "pm-btn-icon",
              isIconOnly && hasLeading
                ? "pm-btn-icon-only"
                : "pm-btn-icon-start",
            )}
          >
            {leadingNode || (loading && <Spinner size={resolvedIconSize} />)}
          </span>
        ) : null}

        {hasLabel ? (
          <span className="pm-btn-label">{labelChildren}</span>
        ) : null}

        {hasTrailing ? (
          <span
            className={cn(
              "pm-btn-icon",
              isIconOnly && hasTrailing
                ? "pm-btn-icon-only"
                : "pm-btn-icon-end",
            )}
          >
            {trailing}
          </span>
        ) : null}
      </span>
    );

    if (
      asChild &&
      React.isValidElement<ButtonAsChildElementProps>(asChildElement)
    ) {
      return React.cloneElement(
        asChildElement,
        {
          ...props,
          ref: composedRef,
          ...(asChildElement.type === "button"
            ? { type, disabled: isDisabled }
            : {}),
          "data-variant": variant,
          "data-color": color,
          "data-size": size,
          "data-icon-size": resolvedIconSize,
          "data-density": density,
          "data-shape": shape,
          "data-justify": justify,
          "data-full-width": fullWidth ? "" : undefined,
          "data-multiline": multiline ? "" : undefined,
          "data-icon-only": isIconOnly ? "" : undefined,
          "data-loading": loading ? "" : undefined,
          "data-disabled": isDisabled ? "" : undefined,
          "aria-label": resolvedAriaLabel,
          "aria-labelledby": resolvedAriaLabelledBy,
          "aria-busy": loading || undefined,
          "aria-disabled": isDisabled
            ? true
            : (ariaDisabled ?? asChildProps?.["aria-disabled"]),
          tabIndex: isDisabled ? -1 : (tabIndex ?? asChildProps?.tabIndex),
          onClick: handleAsChildClick,
          className: cn("pm-btn", asChildProps?.className, className),
        } as ButtonAsChildElementProps & { ref: React.Ref<HTMLElement> },
        content,
      );
    }

    return (
      <button
        ref={ref}
        {...props}
        type={type}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-icon-size={resolvedIconSize}
        data-density={density}
        data-shape={shape}
        data-justify={justify}
        data-full-width={fullWidth ? "" : undefined}
        data-multiline={multiline ? "" : undefined}
        data-icon-only={isIconOnly ? "" : undefined}
        data-loading={loading ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-busy={loading || undefined}
        aria-disabled={ariaDisabled}
        disabled={isDisabled}
        tabIndex={tabIndex}
        onClick={handleButtonClick}
        className={cn("pm-btn", className)}
      >
        {content}
      </button>
    );
  },
);
ButtonPrimitive.displayName = "ButtonPrimitive";

/** Canonical Plugmatica action button; extension-aware by default. */
export const Button = createSemanticButton<ButtonVisualProps>(ButtonPrimitive);

Button.displayName = "Button";
export default Button;

export type { ActionInvocationPayload } from "./createSemanticButton";
