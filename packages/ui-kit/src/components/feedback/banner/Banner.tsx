/**
 * A full-width contextual message bar for pages and sections.
 *
 * Banner is a layout-oriented variant of Callout: horizontal, full width,
 * optional action area and dismiss button.
 *
 * @category Feedback
 * @sidebar 2
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Icons } from "../../ui/icons/index";

export type BannerVariant =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

export interface BannerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Visual intent of the banner.
   *
   * @defaultValue "neutral"
   */
  variant?: BannerVariant;

  /** Optional leading icon. An omitted icon gets the intent default; `null` suppresses it. */
  icon?: React.ReactNode;

  /** Banner title (bold line). */
  title?: React.ReactNode;

  /** Secondary banner text. */
  description?: React.ReactNode;

  /** Right-aligned actions (usually buttons). */
  action?: React.ReactNode;

  /**
   * If provided, a close button is rendered and this callback fires on click.
   */
  onClose?: () => void;
}

/**
 * Root banner surface.
 */
export const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  (
    {
      className,
      variant = "neutral",
      icon,
      title,
      description,
      action,
      onClose,
      children,
      ...props
    },
    ref,
  ) => {
    const { t } = useUiI18n();
    const defaultIcon =
      icon === undefined ? (
        variant === "info" ? (
          <Icons.Info />
        ) : variant === "success" ? (
          <Icons.CheckCircle />
        ) : variant === "warning" ? (
          <Icons.TriangleAlert />
        ) : variant === "danger" ? (
          <Icons.CircleX />
        ) : null
      ) : (
        icon
      );

    // ReactNode permits numeric 0, which should render like other nonempty content.
    const hasContent = (value: React.ReactNode) =>
      value !== null &&
      value !== undefined &&
      typeof value !== "boolean" &&
      value !== "";

    return (
      <div
        ref={ref}
        data-slot="banner"
        data-variant={variant}
        className={cn("pm-banner", className)}
        {...props}
      >
        {hasContent(defaultIcon) && (
          <div
            data-slot="banner-icon"
            className="pm-banner-icon"
            aria-hidden="true"
          >
            {defaultIcon}
          </div>
        )}

        <div data-slot="banner-body" className="pm-banner-body">
          {hasContent(title) && (
            <div data-slot="banner-title" className="pm-banner-title">
              {title}
            </div>
          )}
          {hasContent(description) && (
            <div
              data-slot="banner-description"
              className="pm-banner-description"
            >
              {description}
            </div>
          )}

          {/* Allow custom children for advanced banners */}
          {children}
        </div>

        {(hasContent(action) || onClose) && (
          <div data-slot="banner-actions" className="pm-banner-actions">
            {action}
            {onClose && (
              <ButtonPrimitive
                variant="text"
                size="sm"
                leading={<Icons.X />}
                data-slot="banner-close"
                aria-label={t("actions.dismiss")}
                onClick={onClose}
                className="pm-banner-close"
              />
            )}
          </div>
        )}
      </div>
    );
  },
);
Banner.displayName = "Banner";

export default Banner;
